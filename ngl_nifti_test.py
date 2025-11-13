#!/usr/bin/env python3
# ngl_nifti_quick.py
# Usage:
#   python ngl_nifti_quick.py "https://.../file.nii.gz"
#   python ngl_nifti_quick.py "https://.../file.nii.gz|gzip:|nifti:"
# Optional:
#   --preset bold|t1|t2|dwi   (default: bold)
#   --host https://neuroglancer.bossdb.io  (if you prefer BossDB viewer)

import argparse, json, urllib.parse

PRESETS = {
    "bold": {"range": (0, 2000), "window": (-400, 2000)},
    "t1":   {"range": (0, 1500), "window": (0, 1500)},
    "t2":   {"range": (0, 3000), "window": (0, 3000)},
    "dwi":  {"range": (0, 4000), "window": (0, 4000)},
}

def ensure_nifti_suffix(src: str) -> str:
    if src.endswith("|nifti:") or src.endswith("|gzip:|nifti:"):
        return src
    if src.endswith(".nii.gz"):
        return src + "|gzip:|nifti:"
    if src.endswith(".nii"):
        return src + "|nifti:"
    # Unknown extension? assume user knows—append nifti to force the reader.
    return src + "|nifti:"

def build_state(src: str, preset: str, layout: str, host: str):
    src = ensure_nifti_suffix(src)
    name = src.split("/")[-1].split("?")[0].split("|")[0] or "nifti"

    # Pick min–max (range) + window from preset
    pr = PRESETS[preset]
    shader = {
        "normalized": {
            "range":  [float(pr["range"][0]),  float(pr["range"][1])],
            "window": [float(pr["window"][0]), float(pr["window"][1])],
        }
    }

    state = {
        "layout": layout,  # "4panel" keeps it robust; use xy/yz/xz/etc if you prefer
        "dimensions": { "x":[1e-3,"m"], "y":[1e-3,"m"], "z":[1e-3,"m"], "t":[1,"s"] },
        # start somewhere sane; you can adjust in the viewer if needed
        "position": [0, 0, 0, 0],
        "crossSectionScale": 1,
        "projectionScale": 512,
        "layers": [{
            "type": "image",
            "source": src,
            "name": name,
            "tab": "source",
            "shaderControls": shader,
        }],
        "selectedLayer": {"visible": True, "layer": name},
    }

    payload = urllib.parse.quote(json.dumps(state, separators=(",", ":")), safe="")
    return f"{host}/#!{payload}"

def main():
    ap = argparse.ArgumentParser(description="Neuroglancer URL for NIfTI with baked-in min–max.")
    ap.add_argument("src", help="HTTP(S) URL to .nii or .nii.gz (with or without |gzip:|nifti:)")
    ap.add_argument("--preset", choices=sorted(PRESETS), default="bold", help="Contrast preset")
    ap.add_argument("--layout", default="4panel", help="Viewer layout (xy, yz, xz, xy-3d, 4panel, ...)")
    ap.add_argument("--host", default="https://neuroglancer-demo.appspot.com", help="Viewer host")
    args = ap.parse_args()

    print(build_state(args.src, args.preset, args.layout, args.host))

if __name__ == "__main__":
    main()

