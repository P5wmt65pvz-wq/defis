# Les 96 cartes : technique, perso, image, réglages, cartel. Source unique : fabrique les images et le fichier de l'appli.
N = dict(panda='Pandodo', tortue='Tortulotus', fennec='Fennétoile', mouton='Moutonnerre', chat='Glachaton', cerbere='Cerbraise')
LATIN = dict(panda='Ursus dormiens', tortue='Testudo sine festinatione', fennec='Vulpes stellam tenens', mouton='Ovis tonitrualis', chat='Felis glacialis', cerbere='Canis triceps ardens')
O = list(N)
# planches gravées : repos, joie, effort, compte
GRAV = dict(
 panda=['Pandodo vit dans une forêt de bambous.', 'Il sourit toujours à l’heure du goûter.', 'Il fait un petit effort chaque jour.', 'Il compte ses journées réussies.'],
 tortue=['Tortulotus avance lentement, mais chaque jour.', 'Il sourit quand sa fleur s’ouvre.', 'Il s’entraîne à son rythme.', 'Il compte jusqu’à dix, sans se presser.'],
 fennec=['Fennétoile entend tout, même de très loin.', 'Il ne quitte jamais son étoile.', 'Il s’entraîne le soir, quand il fait frais.', 'Il compte les étoiles avant de dormir.'],
 mouton=['Moutonnerre a un grand cœur sous sa laine.', 'Il sourit plus souvent qu’on ne le croit.', 'Il s’entraîne même les jours d’orage.', 'Il compte les moutons pour s’endormir.'],
 chat=['Glachaton aime l’hiver et la neige.', 'Il ronronne dès qu’il fait froid.', 'Il s’entraîne toujours au frais.', 'Il compte les flocons qui tombent.'],
 cerbere=['Cerbraise a trois têtes qui s’entendent bien.', 'Quand une tête rit, les deux autres aussi.', 'Ses trois têtes s’encouragent.', 'Avec trois têtes, il compte plus vite.'])
P = {1: ((244, 196, 48), (232, 74, 52), (30, 24, 60)), 2: ((94, 74, 214), (255, 206, 58), (22, 16, 60)), 3: ((236, 86, 64), (255, 226, 170), (52, 16, 36)), 4: ((38, 150, 140), (255, 214, 120), (10, 36, 48)), 5: ((248, 226, 196), (240, 110, 80), (30, 40, 80)), 6: ((58, 120, 230), (250, 240, 210), (14, 20, 64)), 7: ((250, 150, 180), (255, 240, 120), (80, 16, 60)), 8: ((120, 186, 90), (250, 240, 200), (20, 50, 40)), 9: ((255, 140, 60), (150, 44, 100), (40, 10, 40)), 10: ((196, 224, 240), (96, 132, 232), (20, 30, 80))}
# affiches : slogan, image, palette, composition, cartel
AFF = dict(
 panda=[('Sieste d’abord', 'panda-compte', 2, 0, 'Pandodo fait une sieste tous les après-midi.'), ('Bambou pour tous', 'panda-joie', 3, 1, 'Il partage volontiers son goûter.'), ('Encore cinq minutes', 'panda-c3', 5, 2, 'Le matin, il lui faut un peu de temps.'), ('Tout doux', 'panda-c1-joie', 7, 3, 'Une affiche pour les jours calmes.')],
 tortue=[('Rien ne presse', 'tortue-c1', 1, 0, 'La devise de Tortulotus.'), ('J’arrive', 'tortue', 10, 1, 'Il finit toujours par arriver.'), ('Pas à pas', 'tortue-c2-joie', 6, 2, 'C’est ainsi qu’il termine toutes ses courses.'), ('On a le temps', 'tortue-c3-compte', 4, 3, 'Il le rappelle souvent à ses amis.')],
 fennec=[('Fais un vœu', 'fennec-joie', 6, 1, 'À garder pour un soir d’étoiles filantes.'), ('Vise la lune', 'fennec', 2, 0, 'Fennétoile rêve d’y aller un jour.'), ('J’entends tout', 'fennec-c3', 1, 3, 'Avec ses grandes oreilles, c’est vrai.'), ('Nuit claire', 'fennec-c1-compte', 9, 2, 'Le temps idéal pour regarder les étoiles.')],
 mouton=[('Ne pas toucher', 'mouton-c3', 1, 0, 'Moutonnerre prend grand soin de sa laine.'), ('Coup de tonnerre', 'mouton', 3, 2, 'On l’entend arriver de loin.'), ('Orage en vue', 'mouton-c2-effort', 4, 1, 'Il sent venir l’orage avant tout le monde.'), ('Je ne boude pas', 'mouton-c1-compte', 6, 3, 'Il boude rarement plus de cinq minutes.')],
 chat=[('Garde ton calme', 'chat', 3, 0, 'Un bon conseil pour les jours difficiles.'), ('Coup de chaud', 'chat-effort', 9, 2, 'Glachaton n’aime pas beaucoup l’été.'), ('À garder au frais', 'chat-c2', 4, 3, 'Pour lui, c’est valable toute l’année.'), ('Pas trop près', 'chat-c3-joie', 1, 1, 'Il se tient toujours loin du soleil.')],
 cerbere=[('Attention au chien', 'cerbere', 4, 0, 'Cerbraise monte la garde, mais il est gentil.'), ('Tous pour un', 'cerbere-joie', 1, 3, 'La devise de ses trois têtes.'), ('Jamais seul', 'cerbere-c1', 7, 1, 'À trois, il y a toujours quelqu’un à qui parler.'), ('Ça chauffe', 'cerbere-c3-effort', 5, 2, 'Ses flammes réchauffent toute la pièce.')])
# néons : image, couleur du tour, couleur du nom, mur, cartel
NEON = dict(
 panda=[('panda-joie', (90, 255, 170), (255, 90, 190), 0, 'L’enseigne de sa cantine préférée.'), ('panda-compte', (120, 140, 255), (255, 210, 90), 1, 'Elle reste allumée pendant qu’il dort.'), ('panda', (255, 120, 90), (90, 230, 255), 2, 'On la voit du bout de la rue.')],
 tortue=[('tortue', (90, 255, 200), (255, 120, 190), 2, 'Elle s’allume tout doucement.'), ('tortue-joie', (255, 150, 60), (120, 255, 140), 0, 'Elle éclaire l’étang à la tombée de la nuit.'), ('tortue-c3-compte', (170, 110, 255), (90, 230, 255), 1, 'Il a mis longtemps à choisir les couleurs.')],
 fennec=[('fennec', (255, 60, 170), (60, 220, 255), 0, 'Elle brille au milieu du désert.'), ('fennec-joie', (80, 170, 255), (255, 220, 80), 1, 'Un repère pour retrouver son chemin la nuit.'), ('fennec-c3-compte', (180, 100, 255), (255, 130, 90), 2, 'De loin, on dirait une constellation.')],
 mouton=[('mouton', (255, 220, 70), (120, 150, 255), 1, 'Elle s’allume les soirs d’orage.'), ('mouton-effort', (90, 210, 255), (255, 230, 90), 0, 'Elle clignote quand le tonnerre gronde.'), ('mouton-c3-joie', (190, 110, 255), (255, 110, 180), 2, 'Il passe la voir tous les soirs.')],
 chat=[('chat', (90, 220, 255), (200, 235, 255), 1, 'Une lumière bleue comme la glace.'), ('chat-joie', (120, 160, 255), (255, 130, 200), 0, 'Elle décore la rue tout l’hiver.'), ('chat-effort', (90, 255, 230), (255, 170, 80), 2, 'Elle s’allume les nuits de grand froid.')],
 cerbere=[('cerbere', (255, 70, 60), (255, 170, 60), 2, 'Une enseigne rouge comme la braise.'), ('cerbere-joie', (255, 150, 40), (255, 80, 110), 0, 'Elle réchauffe les soirs d’hiver.'), ('cerbere-c3', (90, 130, 255), (200, 110, 255), 1, 'Ici, ses flammes sont bleues.')])
# vitraux : image, palette, cartel
VIT = dict(
 panda=[('panda', [(40, 120, 90), (230, 190, 90), (90, 160, 110), (30, 70, 90), (210, 120, 90)], 'Sa forêt de bambous, en morceaux de verre.'), ('panda-c2-joie', [(150, 40, 60), (240, 170, 80), (90, 30, 70), (220, 90, 80), (60, 60, 110)], 'Installé au soleil, là où il aime s’endormir.')],
 tortue=[('tortue', [(30, 120, 140), (220, 80, 120), (240, 180, 70), (40, 70, 150), (60, 150, 90)], 'Sa carapace compte des dizaines de morceaux de verre.'), ('tortue-c3-joie', [(80, 60, 160), (150, 110, 220), (60, 150, 170), (230, 190, 110), (50, 50, 110)], 'Un vitrail installé au bord de l’eau.')],
 fennec=[('fennec', [(40, 50, 140), (240, 190, 80), (90, 60, 170), (30, 90, 160), (220, 120, 90)], 'Son étoile laisse passer la lumière.'), ('fennec-c1-joie', [(30, 110, 110), (240, 200, 110), (40, 60, 120), (110, 180, 150), (200, 90, 110)], 'Les couleurs d’une nuit d’été.')],
 mouton=[('mouton', [(50, 60, 140), (240, 200, 70), (90, 100, 170), (40, 40, 90), (200, 170, 90)], 'Une laine bleue, faite de petits morceaux de verre.'), ('mouton-c3-joie', [(100, 50, 150), (250, 200, 80), (60, 40, 120), (200, 90, 160), (40, 80, 150)], 'Les couleurs d’un ciel d’orage.')],
 chat=[('chat', [(40, 110, 200), (90, 190, 230), (120, 80, 190), (30, 60, 140), (210, 230, 240)], 'Du verre bleu et blanc, comme la banquise.'), ('chat-c2-joie', [(230, 130, 150), (250, 200, 160), (150, 90, 170), (90, 60, 140), (240, 220, 200)], 'Du verre rose, pour le printemps.')],
 cerbere=[('cerbere-joie', [(150, 30, 40), (240, 140, 40), (90, 20, 60), (250, 200, 80), (60, 20, 70)], 'Du verre rouge et orange, comme ses flammes.'), ('cerbere-c1', [(30, 110, 80), (160, 210, 90), (20, 60, 90), (240, 200, 90), (50, 40, 80)], 'Ici, ses flammes sont vertes.')])
# chefs-d'œuvre : image, tableau, cadrage, place, légende, cartel, options
TOI = dict(
 panda=[('panda-joie', 'bambous', (.5, .5, 1.0), (.48, .80, .64), 'd’après Utagawa Hiroshige, 1857', 'Pandodo devant les quais de bambou d’Edo.', {}), ('panda-compte', 'friedrich-mer', (.5, .42, .84), (.52, .80, .66), 'd’après Caspar David Friedrich, vers 1817', 'Pandodo au-dessus de la mer de nuages.', {})],
 tortue=[('tortue', 'nympheas', (.5, .45, .92), (.5, .80, .74), 'd’après Claude Monet, 1916', 'Tortulotus parmi les nymphéas de Monet.', {}), ('tortue-joie', 'aivazovsky-vague', (.52, .5, 1.0), (.50, .815, .62), 'd’après Ivan Aïvazovski, 1850', 'Il reste calme au milieu de la tempête.', {})],
 fennec=[('fennec-joie', 'nuit-etoilee', (.70, .5, 1.0), (.42, .845, .60), 'd’après Vincent van Gogh, 1889', 'Fennétoile sous la nuit étoilée de Van Gogh.', {}), ('fennec', 'church-aurore', (.40, .44, .88), (.50, .82, .56), 'd’après Frederic Edwin Church, 1865', 'Il découvre sa première aurore boréale.', {})],
 mouton=[('mouton', 'orage-fuji', (.76, .5, 1.0), (.44, .775, .66), 'd’après Katsushika Hokusai, vers 1830', 'Un orage au pied du mont Fuji.', {}), ('mouton-effort', 'bierstadt-orage', (.40, .5, 1.0), (.52, .80, .70), 'd’après Albert Bierstadt, 1866', 'Il attend la fin de l’orage, en montagne.', {})],
 chat=[('chat', 'friedrich-glace', (.52, .5, 1.0), (.50, .80, .66), 'd’après Caspar David Friedrich, 1824', 'Glachaton au milieu de la banquise.', {}), ('chat-joie', 'sohlberg', (.5, .5, 1.0), (.50, .81, .60), 'd’après Harald Sohlberg, 1914', 'Une nuit d’hiver dans les montagnes de Norvège.', {})],
 cerbere=[('cerbere', 'vesuve', (.23, .5, 1.0), (.50, .82, .66), 'd’après Pierre-Jacques Volaire, 1771', 'Cerbraise devant le Vésuve en éruption.', {}), ('cerbere-joie', 'monet-impression', (.5, .5, 1.0), (.50, .82, .66), 'd’après Claude Monet, 1872', 'Un lever de soleil sur le port du Havre.', {})])
OR = dict(panda=('panda-joie', 'La carte la plus rare de Pandodo.'), tortue=('tortue', 'Une médaille gagnée à force de patience.'), fennec=('fennec', 'Une médaille qui brille comme son étoile.'), mouton=('mouton', 'Il la garde précieusement.'), chat=('chat', 'Une médaille froide et brillante, comme lui.'), cerbere=('cerbere', 'Une seule médaille pour trois têtes.'))
def cartes():
    L = []; n = 0; H = ['', '-joie', '-effort', '-compte']
    def aj(t, p, x, c): L.append(dict(n=len(L) + 1, t=t, p=p, x=x, c=c))
    for p in O:
        for i in range(4): aj('gravure', p, dict(img=p + H[i], planche=len(L) + 1), GRAV[p][i])
    for p in O:
        for m, im, pal, co, c in AFF[p]: aj('affiche', p, dict(img=im, pal=P[pal], compo=co, mot=m), c)
    for p in O:
        for im, a, b, mur, c in NEON[p]: aj('neon', p, dict(img=im, c1=a, c2=b, mur=mur), c)
    for p in O:
        for im, pal, c in VIT[p]: aj('vitrail', p, dict(img=im, pal=pal), c)
    for p in O:
        for im, tab, cad, pl, leg, c, op in TOI[p]: aj('toile', p, dict(img=im, tab=tab, cad=cad, pl=pl, leg=leg, op=op), c)
    for p in O: aj('or', p, dict(img=OR[p][0]), OR[p][1])
    return L
if __name__ == '__main__':
    L = cartes(); print(len(L), max(len(x['c']) for x in L)); import os; print([x['x']['img'] for x in L if not os.path.exists(os.environ.get('ATELIER', '/tmp/cartes') + '/persos/' + x['x']['img'] + '.png')])
