# le corps humain (données MakeHuman, CC0) lu et monté dans Blender : maillage, vêtements, squelette
import gzip, json, struct, sys, os, math
import numpy as np
A = os.environ.get('CORPS', 'package/assets') + '/'
def pack(f):
    b = gzip.decompress(open(A + f, 'rb').read()); n = struct.unpack('<I', b[4:8])[0]; d = json.loads(b[8:8 + n]); o = 8 + n
    T = {'Uint32Array': '<u4', 'Uint16Array': '<u2', 'Int16Array': '<i2', 'Uint8Array': 'u1', 'Float32Array': '<f4'}
    for dec in (0, 1, 2, 3):
        if (o + dec) % 4 == 0: o += dec; break
    return d['meta'], {a['name']: np.frombuffer(b, T[a['type']], a['length'], o + a['offset']) for a in d['arrays']}
