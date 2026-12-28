export PX=600 ECH=24 SEUL= # d’abord : CORPS=…/package/assets SORT=<dossier des images> PY=<python avec bpy>
f(){ IDS="$1" PART=$2 ${PY:-python3} "$(dirname "$0")/rend.py" 2>&1 | grep -E "Error|line " ; }
for i in 0 1 2 3; do f "pompes squats burpees burpees_f tractions dips planche planche_f cote cote_f pompes_f squats_f tractions_f dips_t chaise chaise_f balade course douche douche_fond sommeil" $i/4 & done; wait; ls "$SORT" | wc -l
