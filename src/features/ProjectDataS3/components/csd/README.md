These browser modules are adapted from ui-niivue's CSD overlay so the native
brainlife-lite viewer can display the same MRtrix3 SH glyphs. Keep SH math and
MZ3 serialization in sync with ui-niivue. The native overlay accepts an explicit
controls container so multiple dataset viewers do not share a global header.

CSD meshes use NiiVue's meshXRay mode: glyphs on the crosshair planes stay visible
through the opaque coefficient-volume background in the default 3D view.
