h=open('page.html').read().replace('/*IMAGES*/',open('images.json').read()).replace('/*MOTEUR*/',open('moteur.js').read()); open('index.html','w').write(h); print(len(h)//1024,'Ko')
