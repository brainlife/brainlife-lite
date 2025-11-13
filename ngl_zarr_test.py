import sys
import json
import urllib.parse

def build_ng_url(src, pos=(0, 0), cs_scale=1, proj_scale=1024, host="https://neuroglancer-demo.appspot.com"):
    # Ensure suffix is present
    if not src.endswith("|zarr2:"):
        if src.endswith("/"):
            src = src + "|zarr2:"
        else:
            src = src + "/|zarr2:"

    layer_name = src.removesuffix("/|zarr2:").removesuffix("|zarr2:").removesuffix("/").split("/")[-1]


    state = {
        "layout": "xy",
        "dimensions": {"x": [1, ""], "y": [1, ""]},  # 2-D view
        "position": [pos[0], pos[1]],
        "crossSectionScale": cs_scale,
        "projectionScale": proj_scale,
        "layers": [
            {"type": "image", "source": src, "name": layer_name}
        ],
        "selectedLayer": {"visible": True, "layer": layer_name},
    }

    payload = urllib.parse.quote(json.dumps(state, separators=(",", ":")), safe="")
    return f"{host}/#!{payload}"

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python neuroglancer_test.py <zarr_source_url>")
        sys.exit(1)

    src_arg = sys.argv[1]
    url = build_ng_url(src_arg, pos=(4365, 5500), cs_scale=1)
    print(url)

