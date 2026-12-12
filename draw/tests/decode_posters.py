"""Verify the exported images themselves, including pages after the first."""
from pathlib import Path
import json
import sys
import zxingcpp
import cv2

root = Path(sys.argv[1])
manifest = json.loads((root/'manifest.json').read_text('utf-8'))
for entry in manifest:
    img = cv2.imread(str(root/entry['file']))
    for target in [img, cv2.resize(img, (540, img.shape[0]//2), interpolation=cv2.INTER_AREA)]:
        barcode = zxingcpp.read_barcode(target)
        assert barcode and barcode.text == entry['url'], entry['file']
print(len(manifest), 'PNG codes decoded, full and half size')
