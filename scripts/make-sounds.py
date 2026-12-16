"""Ringly ses efektlerini sentezler (telifsiz, tamamen kodla üretilir).
Çalıştır: python3 scripts/make-sounds.py  → assets/sounds/*.wav (mono, 44.1 kHz, 16 bit)"""
import math, os, struct, wave, random

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'sounds')

def env(t, dur, a=0.005, r=None):
    """Hızlı atak + üstel sönüm."""
    r = r or dur
    if t < a: return t / a
    return math.exp(-(t - a) / (r / 5))

def tone(freq, dur, vol=0.5, harm=((1, 1.0), (2, 0.25), (3, 0.08)), a=0.004, r=None, glide=0.0):
    n = int(SR * dur); out = []
    ph = [0.0] * len(harm)
    for i in range(n):
        t = i / SR
        f = freq * (1 + glide * t / dur)
        s = 0.0
        for k, (m, g) in enumerate(harm):
            ph[k] += 2 * math.pi * f * m / SR
            s += g * math.sin(ph[k])
        out.append(vol * s * env(t, dur, a, r))
    return out

def mix(*parts):
    """(başlangıç_sn, örnekler) listesi → tek ses."""
    end = max(int(st * SR) + len(p) for st, p in parts)
    buf = [0.0] * end
    for st, p in parts:
        o = int(st * SR)
        for i, v in enumerate(p): buf[o + i] += v
    return buf

def click(freq, dur, vol):
    """Tahta 'tık': kısa gürültü patlaması + rezonans."""
    random.seed(7); n = int(SR * dur); out = []
    ph = 0.0
    for i in range(n):
        t = i / SR
        ph += 2 * math.pi * freq / SR
        noise = random.uniform(-1, 1) * math.exp(-t / 0.002)
        out.append(vol * (0.55 * math.sin(ph) + 0.45 * noise) * math.exp(-t / (dur / 6)))
    return out

def write(name, samples, fade_ms=4):
    peak = max(1e-9, max(abs(s) for s in samples))
    g = 0.89 / peak if peak > 0.89 else 1.0
    f = int(SR * fade_ms / 1000)
    for i in range(min(f, len(samples))): samples[-1 - i] *= i / f
    with wave.open(os.path.join(OUT, name), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, s * g)) * 32767)) for s in samples))

os.makedirs(OUT, exist_ok=True)
C5, E5, G5, C6, E6, G6 = 523.25, 659.25, 783.99, 1046.5, 1318.5, 1568.0

# Geri sayım: son 10 saniye yumuşak tık, son 3 saniye daha tiz ve belirgin
write('tick.wav', click(1800, 0.06, 0.35))
write('tick-urgent.wav', mix((0, click(2600, 0.07, 0.5)), (0, tone(1760, 0.09, 0.18, harm=((1, 1),), r=0.08))))
# Tur başlangıcı: kısa yükselen iki nota
write('start.wav', mix((0, tone(G5, 0.12, 0.35, r=0.12)), (0.09, tone(C6, 0.22, 0.4, r=0.22))))
# Doğru: parlak yükselen üçlü arpej
bell = ((1, 1.0), (2, 0.35), (3, 0.12), (4.2, 0.05))
write('correct.wav', mix((0, tone(C6, 0.18, 0.32, bell, r=0.18)),
                         (0.07, tone(E6, 0.18, 0.32, bell, r=0.18)),
                         (0.14, tone(G6, 0.34, 0.36, bell, r=0.34))))
# Yanlış: alçak, yumuşak, aşağı kayan iki nota (cezalandırıcı değil)
soft = ((1, 1.0), (2, 0.15), (3, 0.3))
write('wrong.wav', mix((0, tone(311.1, 0.16, 0.42, soft, r=0.16, glide=-0.03)),
                       (0.13, tone(233.1, 0.32, 0.42, soft, r=0.3, glide=-0.06))))
# Süre bitti: aşağı inen üç nota
write('time-up.wav', mix((0, tone(G5, 0.16, 0.35, r=0.16)), (0.14, tone(E5, 0.16, 0.35, r=0.16)),
                         (0.28, tone(C5, 0.45, 0.4, r=0.45))))
print(sorted(os.listdir(OUT)))
