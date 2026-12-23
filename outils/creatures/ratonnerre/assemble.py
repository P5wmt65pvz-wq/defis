import base64,sys,os
P=sys.argv[1] if len(sys.argv)>1 else '/home/user/defis/pompes/polices/bagel.woff2'
l=lambda f:open(os.path.join(os.path.dirname(os.path.abspath(__file__)),f)).read()
h=l('page.html').replace('@@POLICE@@','data:font/woff2;base64,'+base64.b64encode(open(P,'rb').read()).decode()).replace('@@RATON@@',l('raton.js')).replace('@@VIE@@',l('vie.js'))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'index.html'),'w').write(h);print(len(h)//1024,'Ko')
