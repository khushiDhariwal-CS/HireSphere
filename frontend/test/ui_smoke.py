from playwright.sync_api import sync_playwright, expect
from urllib.parse import urlparse,parse_qs
from pathlib import Path
import json, os
BASE=os.environ.get('HS_UI_BASE','http://127.0.0.1:4173')
output=Path(os.environ['HS_SCREENSHOT_DIR']) if os.environ.get('HS_SCREENSHOT_DIR') else None
if output: output.mkdir(parents=True,exist_ok=True)
def shot(page,name):
    if output: page.screenshot(path=str(output/name),full_page=True)
assert urlparse(BASE).hostname in ('localhost','127.0.0.1','::1'), 'UI smoke tests must use a local preview'
job={'_id':'example-role','companyName':'Example Studio','title':'Frontend developer','description':'Build thoughtful interfaces with a collaborative team.','requirements':['React and JavaScript','Accessible responsive interfaces'],'skillsRequired':['React','TypeScript'],'location':'Remote','workMode':'remote','experienceLevel':'entry','employmentType':'full-time','minYearsExperience':0,'salaryRange':{'min':100000,'max':200000,'currency':'INR'},'createdAt':'2026-12-30T10:00:00.000Z','expiresAt':'2027-02-01T10:00:00.000Z'}
checks=[]; errors=[]; job_queries=[]; state={'role':'candidate','saved':False,'applied':False}
def check(name): checks.append(name);print('PASS',name,flush=True)
def handler(route):
    url=urlparse(route.request.url);path=url.path.removeprefix('/api');q=parse_qs(url.query);method=route.request.method
    user={'_id':'example-user','name':'Alex Example','email':'alex@example.test','role':state['role']}
    if path=='/jobs':
        job_queries.append(q); visible=not q.get('search',[''])[0].startswith('nothing') and q.get('workMode',['all'])[0] in ('all','remote')
        data={'jobs':[job] if visible else [],'pagination':{'total':int(visible),'pages':1}}
    elif path=='/jobs/example-role':data={'job':job,'isSaved':state['saved'],'hasApplied':state['applied']}
    elif path=='/auth/login':data={'user':user,'token':'local-fixture-token'}
    elif path=='/auth/me':data={'user':user}
    elif path=='/auth/logout':data={}
    elif path=='/candidate/dashboard':data={'stats':{'applicationsCount':int(state['applied']),'interviewsCount':0,'savedJobsCount':int(state['saved']),'profileCompleteness':45,'resumesCount':1},'recommendedJobs':[dict(job,matchScore=82)],'recentApplications':[],'upcomingInterviews':[]}
    elif path=='/recruiter/dashboard':data={'stats':{'activeJobsCount':1,'totalJobsCount':1,'totalApplicationsCount':2,'shortlistedCount':1,'scheduledInterviewsCount':1},'pipelineBreakdown':[{'_id':'applied','count':1},{'_id':'shortlisted','count':1}],'recentApplications':[]}
    elif path=='/notifications':data={'notifications':[],'unreadCount':0}
    elif path=='/applications/mine':data={'applications':[]}
    elif path=='/resumes':data={'resumes':[{'_id':'sample-resume','title':'Fictional résumé','isPrimary':True}]}
    elif path=='/candidate/saved-jobs/example-role':state['saved']=not state['saved'];data={'saved':state['saved']}
    elif path=='/applications' and method=='POST':state['applied']=True;data={'application':{'_id':'sample-application'}}
    else:data={}
    route.fulfill(status=200,content_type='application/json',body=json.dumps({'success':True,'data':data}))
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('HS_BROWSER_EXECUTABLE'),headless=True,args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width':1440,'height':1000})
    ctx.route('**/api/**',handler)
    page=ctx.new_page();page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(BASE);expect(page.get_by_role('heading',name='Good work begins with a little clarity.')).to_be_visible()
    page.evaluate("document.fonts.ready"); print(page.evaluate("""async () => { try { await document.fonts.load('16px "DM Sans Variable"', 'HireSphere'); await document.fonts.load('32px "Playfair Display Variable"', 'Good work'); }catch(e){return String(e)} return {body:getComputedStyle(document.body).fontFamily,head:getComputedStyle(document.querySelector('h1')).fontFamily,fonts:[...document.fonts].map(f=>[f.family,f.status]),loaded:document.fonts.check('16px "DM Sans Variable"', 'HireSphere')}}"""),flush=True);assert page.evaluate("""document.fonts.check('16px "DM Sans Variable"', 'HireSphere')""");check('Desktop landing renders with local font')
    shot(page,'HireSphere-new-desktop.png')
    page.get_by_role('link',name='Find my next role').click();expect(page.get_by_role('heading',name='Find work that fits your life.')).to_be_visible();expect(page.get_by_text('Frontend developer',exact=True)).to_be_visible();check('Landing CTA navigates to real job results')
    page.get_by_label('Search roles, skills or companies').fill('nothing');page.get_by_role('button',name='Search',exact=True).click();expect(page.get_by_text('No matches right now.')).to_be_visible();check('Job search shows a useful empty state')
    page.get_by_role('button',name='Reset filters').first.click();expect(page.get_by_text('Frontend developer',exact=True)).to_be_visible();check('Reset filters fetches unfiltered job results')
    page.get_by_label('Work mode').select_option('hybrid');expect(page.get_by_text('No matches right now.')).to_be_visible();page.get_by_label('Work mode').select_option('remote');expect(page.get_by_text('Frontend developer',exact=True)).to_be_visible();check('Mode filter fetches and renders results')
    page.get_by_role('link',name='Example Studio',exact=False).first.click();expect(page.get_by_role('heading',name='Frontend developer')).to_be_visible();expect(page.get_by_role('button',name='Apply Now')).to_be_visible();check('Job card opens job detail')
    page.get_by_role('button',name='Apply Now').click();expect(page.get_by_role('heading',name='Sign in',exact=True)).to_be_visible();check('Signed-out application redirects securely to login')
    page.get_by_label('Email address').fill('alex@example.test');page.get_by_label('Password',exact=True).fill('fixture-password');page.get_by_role('button',name='Show password').click();assert page.locator('#login-password').get_attribute('type')=='text';page.get_by_role('button',name='Hide password').click();assert page.locator('#login-password').get_attribute('type')=='password';check('Password visibility toggle works')
    page.get_by_role('button',name='Sign in',exact=True).click();expect(page.get_by_role('heading',name='Welcome back, Alex.')).to_be_visible();expect(page.get_by_text('45%',exact=True)).to_be_visible();check('Candidate login renders real API-derived dashboard counts')
    shot(page,'HireSphere-new-candidate.png')
    page.get_by_role('link',name='Career tools',exact=True).first.click();expect(page.get_by_role('heading',name='Build confidence, step by step.')).to_be_visible();assert page.get_by_role('link',name='Open tool').count()==7;check('Career tools hub links all seven original tools')
    page.get_by_role('link',name='Applications',exact=True).click();expect(page.get_by_text('Nothing to track yet.')).to_be_visible();check('Applications empty-state route')
    page.goto(BASE+'/jobs/example-role');expect(page.get_by_role('heading',name='Frontend developer')).to_be_visible();page.get_by_role('button',name='Save',exact=True).click();expect(page.get_by_role('button',name='Saved')).to_be_visible();check('Save job invokes existing API')
    page.get_by_role('button',name='Apply Now').click();expect(page.get_by_role('heading',name='Apply for Frontend developer')).to_be_visible();page.get_by_role('button',name='Submit Application').click();expect(page.get_by_role('button',name='Applied')).to_be_visible();check('Application modal, résumé selection and API submission preserved')
    page.goto(BASE+'/recruiter');expect(page.get_by_role('heading',name='Welcome back, Alex.')).to_be_visible();check('Candidate remains blocked from recruiter workspace')
    page.get_by_role('button',name='Sign out').click();expect(page.get_by_role('heading',name='Sign in',exact=True)).to_be_visible();check('Logout redirects to login')
    page.goto(BASE+'/register?role=recruiter');expect(page.get_by_role('button',name='recruiter')).to_have_attribute('aria-pressed','true');expect(page.get_by_placeholder('Acme Corp')).to_be_visible();check('Recruiter CTA selects recruiter registration')
    state['role']='recruiter';page.goto(BASE+'/login');page.get_by_label('Email address').fill('recruiter@example.test');page.get_by_label('Password',exact=True).fill('fixture-password');page.get_by_role('button',name='Sign in',exact=True).click();expect(page.get_by_role('heading',name='Good hiring starts with people.')).to_be_visible();check('Recruiter role lands on recruiter dashboard')
    shot(page,'HireSphere-new-recruiter.png')
    page.get_by_role('link',name='Post a job',exact=True).last.click();expect(page.get_by_role('heading',name='Post a New Job')).to_be_visible(timeout=10000);check('Post job CTA opens existing recruiter form')
    mobile=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2);mobile.route('**/api/**',handler);m=mobile.new_page();m.on('pageerror',lambda e: errors.append(str(e)));m.goto(BASE);expect(m.get_by_role('heading',name='Good work begins with a little clarity.')).to_be_visible();assert m.evaluate('document.documentElement.scrollWidth <= window.innerWidth');m.evaluate("document.fonts.ready");shot(m,'HireSphere-new-mobile.png');check('390px mobile landing has no horizontal overflow')
    m.get_by_role('button',name='Open navigation').click();expect(m.get_by_role('navigation',name='Mobile navigation')).to_be_visible();m.get_by_role('button',name='Close navigation').click();expect(m.get_by_role('navigation',name='Mobile navigation')).to_have_count(0);check('Mobile menu opens and closes')
    m.get_by_role('link',name='Find my next role').click();expect(m.get_by_text('Frontend developer',exact=True)).to_be_visible();assert m.evaluate('document.documentElement.scrollWidth <= window.innerWidth');check('Mobile job discovery is responsive')
    assert not errors, errors
    check('No uncaught JavaScript errors')
    browser.close()
print(json.dumps({'passed':len(checks),'checks':checks,'browserErrors':errors},indent=2))
