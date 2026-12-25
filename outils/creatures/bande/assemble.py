import base64,sys,os
D=os.path.dirname(os.path.abspath(__file__));P=sys.argv[1] if len(sys.argv)>1 else '/home/user/defis/pompes/polices/bagel.woff2'
l=lambda f:open(os.path.join(D,f)).read()
c='\n'.join('<script>'+l(f+'.js')+'</script>' for f in ('encre','ratonnerre','grenobulle','hamstournesol','narvanille','teckroissant','gestes','vie'))
h=l('page.html').replace('@@POLICE@@','data:font/woff2;base64,'+base64.b64encode(open(P,'rb').read()).decode()).replace('@@CODE@@',c)
open(os.path.join(D,'index.html'),'w').write(h);print(len(h)//1024,'Ko')
