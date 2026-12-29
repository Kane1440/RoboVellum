from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
import urllib.request
source=Path('.tmp/noto.ttf')
if not source.exists():
    source.parent.mkdir(exist_ok=True)
    urllib.request.urlretrieve("https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf",source)
font=TTFont(source)
options=subset.Options()
options.layout_features=[]
s=subset.Subsetter(options)
text=''.join(p.read_text() for p in Path('src').rglob('*.js'))+'机器人工程师百科全书互动实验知识图谱技术领域探索学习路线'
s.populate(text=''.join(c for c in set(text) if ord(c)>0x2e00))
s.subset(font)
font.flavor="woff2"
font.save("docs/assets/cn.woff2")
