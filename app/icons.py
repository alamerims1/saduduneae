# أيقونة التطبيق وشاشة البداية، من رسومات اللعبة نفسها. يشتغل مرة وحدة: python3 icons.py
from PIL import Image, ImageDraw
A = Image.open('../game/atlas.png').convert('RGBA')
OUT = 'ios/App/App/Assets.xcassets/'
N = 171
SKY = [(110, 40, 32), (138, 50, 34), (168, 64, 40), (196, 88, 48), (218, 118, 62)]
INK, CREAM, RUST = (43, 24, 16), (243, 226, 196), (168, 60, 40)
im = Image.new('RGB', (N, N), SKY[0]); d = ImageDraw.Draw(im)
for i, c in enumerate(SKY): d.rectangle((0, i * 27, N, N), fill=c)
d.ellipse((74, 14, 160, 100), fill=(246, 206, 128)); d.ellipse((80, 20, 154, 94), fill=(252, 226, 160))
camel = A.crop((291, 0, 291 + 290, 220))  # الذلول الكبيرة
im.paste(camel, (-97, 12), camel)
y = 137
d.rectangle((0, y, N, N), fill=INK); d.rectangle((0, y + 2, N, y + 5), fill=RUST); d.rectangle((0, y + 28, N, y + 31), fill=RUST)
for cx in range(9, N + 12, 19):
    for r, c in ((9, CREAM), (6, RUST), (3, CREAM)):
        for k in range(-r, r + 1): d.line((cx - (r - abs(k)), y + 17 + k, cx + (r - abs(k)), y + 17 + k), fill=c)
im.resize((N * 6, N * 6), 0).crop((1, 1, 1025, 1025)).save(OUT + 'AppIcon.appiconset/AppIcon-512@2x.png')

W = 2732
s = Image.new('RGB', (W, W), (110, 66, 41)); k = camel.resize((290 * 2, 220 * 2), 0); s.paste(k, ((W - k.width) // 2, (W - k.height) // 2), k)
s = s.quantize(64)
for n in ('', '-1', '-2'): s.save(OUT + f'Splash.imageset/splash-2732x2732{n}.png')
