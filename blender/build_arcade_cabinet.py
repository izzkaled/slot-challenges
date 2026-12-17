"""
Realistic arcade slot cabinet for the web (GLB).

  blender --background --python build_arcade_cabinet.py
"""

from __future__ import annotations

import math
import shutil
from pathlib import Path

import bpy

ROOT = Path(__file__).resolve().parent
OUT_DIR = ROOT / "export"
PUBLIC_DIR = ROOT.parent / "public" / "models"
OUT_BLEND = OUT_DIR / "arcade_cabinet.blend"
OUT_GLB = OUT_DIR / "arcade_cabinet.glb"


def clear_scene() -> None:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for block in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras):
        for item in list(block):
            block.remove(item)


def apply_bevel(obj: bpy.types.Object, width: float = 0.01, segments: int = 4) -> None:
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)


def smooth(obj: bpy.types.Object) -> None:
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.shade_smooth()


def mat(
    name: str,
    *,
    color: tuple[float, float, float, float],
    metallic: float = 0.0,
    roughness: float = 0.4,
    emission: tuple[float, float, float, float] | None = None,
    emission_strength: float = 0.0,
    coat: float = 0.0,
    alpha: float = 1.0,
) -> bpy.types.Material:
    m = bpy.data.materials.new(name=name)
    m.use_nodes = True
    nodes = m.node_tree.nodes
    links = m.node_tree.links
    nodes.clear()
    out = nodes.new("ShaderNodeOutputMaterial")
    out.location = (300, 0)
    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (0, 0)
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if "Alpha" in bsdf.inputs:
        bsdf.inputs["Alpha"].default_value = alpha
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if emission and emission_strength > 0:
        bsdf.inputs["Emission Color"].default_value = emission
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    if alpha < 1.0:
        m.blend_method = "BLEND"
    return m


def box(
    name: str,
    size: tuple[float, float, float],
    loc: tuple[float, float, float],
    material: bpy.types.Material,
    bevel_w: float = 0.008,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel_w > 0:
        apply_bevel(obj, bevel_w)
    smooth(obj)
    obj.data.materials.append(material)
    return obj


def cyl(
    name: str,
    radius: float,
    depth: float,
    loc: tuple[float, float, float],
    rot: tuple[float, float, float],
    material: bpy.types.Material,
    verts: int = 64,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cylinder_add(
        radius=radius, depth=depth, location=loc, rotation=rot, vertices=verts
    )
    obj = bpy.context.active_object
    obj.name = name
    smooth(obj)
    obj.data.materials.append(material)
    return obj


def build() -> None:
    body = mat("Body", color=(0.015, 0.04, 0.06, 1), metallic=0.25, roughness=0.22, coat=0.45)
    chrome = mat("Chrome", color=(0.9, 0.92, 0.95, 1), metallic=1.0, roughness=0.06)
    gold = mat("Gold", color=(0.78, 0.52, 0.14, 1), metallic=1.0, roughness=0.18)
    neon = mat(
        "Neon",
        color=(0.05, 0.85, 0.7, 1),
        metallic=0.15,
        roughness=0.2,
        emission=(0.25, 1.0, 0.85, 1),
        emission_strength=8.0,
    )
    amber = mat(
        "Amber",
        color=(0.95, 0.5, 0.05, 1),
        metallic=0.05,
        roughness=0.3,
        emission=(1.0, 0.5, 0.05, 1),
        emission_strength=5.5,
    )
    wood = mat("Wood", color=(0.1, 0.055, 0.03, 1), metallic=0.0, roughness=0.5, coat=0.2)
    felt = mat("Felt", color=(0.02, 0.02, 0.025, 1), metallic=0.0, roughness=0.9)
    screen = mat(
        "Screen",
        color=(0.01, 0.015, 0.02, 1),
        metallic=0.0,
        roughness=0.35,
        emission=(0.04, 0.1, 0.09, 1),
        emission_strength=0.8,
    )
    glass = mat(
        "Glass",
        color=(0.6, 0.8, 0.9, 1),
        metallic=0.0,
        roughness=0.04,
        alpha=0.18,
        coat=1.0,
    )
    btn = mat(
        "Button",
        color=(0.05, 0.75, 0.55, 1),
        metallic=0.35,
        roughness=0.2,
        emission=(0.15, 1.0, 0.75, 1),
        emission_strength=3.0,
    )
    rubber = mat("Rubber", color=(0.05, 0.05, 0.05, 1), metallic=0.0, roughness=0.85)

    # Proportions tuned for a 3/4 front camera
    box("Body", (0.78, 0.58, 1.25), (0, 0.05, 0.72), body, 0.022)
    box("Base", (0.86, 0.66, 0.14), (0, 0.05, 0.06), wood, 0.016)
    box("Kick", (0.8, 0.05, 0.2), (0, -0.28, 0.24), chrome, 0.005)

    for x, name in ((-0.33, "FootL"), (0.33, "FootR"), (-0.33, "FootLB"), (0.33, "FootRB")):
        y = -0.22 if "B" not in name else 0.28
        cyl(name, 0.035, 0.04, (x, y, 0.02), (0, 0, 0), rubber, 32)

    # Marquee
    box("Marquee", (0.84, 0.2, 0.26), (0, -0.08, 1.52), body, 0.02)
    box("MarqueeLite", (0.74, 0.025, 0.18), (0, -0.185, 1.52), amber, 0.004)
    box("NeonTop", (0.82, 0.035, 0.025), (0, -0.18, 1.67), neon, 0.003)
    box("NeonBot", (0.82, 0.035, 0.025), (0, -0.18, 1.37), neon, 0.003)
    # Marquee bulbs
    for i, x in enumerate((-0.32, -0.16, 0.0, 0.16, 0.32)):
        cyl(f"Bulb_{i}", 0.018, 0.02, (x, -0.2, 1.67), (math.radians(90), 0, 0), amber, 24)

    # Side panels
    box("SideL", (0.025, 0.52, 1.0), (-0.4, 0.02, 0.75), neon, 0.002)
    box("SideR", (0.025, 0.52, 1.0), (0.4, 0.02, 0.75), neon, 0.002)
    box("GoldRailL", (0.02, 0.54, 0.03), (-0.41, 0.02, 1.2), gold, 0.002)
    box("GoldRailR", (0.02, 0.54, 0.03), (0.41, 0.02, 1.2), gold, 0.002)

    # Screen assembly
    box("Bezel", (0.68, 0.1, 0.48), (0, -0.2, 0.98), chrome, 0.012)
    box("Glass", (0.6, 0.012, 0.4), (0, -0.255, 0.98), glass, 0.002)
    for i, x in enumerate((-0.19, 0.0, 0.19)):
        box(f"ReelFace_{i}", (0.16, 0.02, 0.32), (x, -0.248, 0.98), screen, 0.004)
        cyl(
            f"Drum_{i}",
            0.12,
            0.14,
            (x, -0.08, 0.98),
            (math.radians(90), 0, 0),
            felt,
        )

    # Control deck
    box("Deck", (0.76, 0.32, 0.07), (0, -0.3, 0.58), body, 0.014)
    box("DeckGold", (0.72, 0.28, 0.012), (0, -0.3, 0.62), gold, 0.003)
    cyl("SpinBtn", 0.06, 0.035, (0.2, -0.38, 0.65), (0, 0, 0), btn)
    cyl("SpinRing", 0.072, 0.014, (0.2, -0.38, 0.632), (0, 0, 0), chrome)
    # Lock switches
    for i, x in enumerate((-0.22, -0.05, 0.12)):
        cyl(f"Lock_{i}", 0.018, 0.03, (x, -0.4, 0.64), (0, 0, 0), chrome, 24)

    # Lever
    cyl("Lever", 0.014, 0.32, (-0.3, -0.42, 0.78), (math.radians(28), 0, 0), chrome)
    cyl("LeverKnob", 0.04, 0.055, (-0.3, -0.54, 0.92), (0, 0, 0), btn)

    # Coin tray + vents
    box("Tray", (0.3, 0.14, 0.045), (0, -0.36, 0.44), chrome, 0.006)
    for i, z in enumerate((0.85, 0.78, 0.71)):
        box(f"Vent_{i}", (0.35, 0.02, 0.015), (0, 0.33, z), chrome, 0.001)

    # Studio lights (not exported)
    bpy.ops.object.light_add(type="AREA", location=(1.2, -1.6, 2.2))
    key = bpy.context.active_object
    key.data.energy = 160
    key.data.size = 1.6
    key.rotation_euler = (math.radians(55), 0, math.radians(30))

    bpy.ops.object.light_add(type="AREA", location=(-1.3, -0.8, 1.7))
    fill = bpy.context.active_object
    fill.data.energy = 55
    fill.data.size = 2.0
    fill.data.color = (0.5, 0.8, 1.0)

    bpy.ops.object.light_add(type="POINT", location=(0, -0.35, 1.55))
    tip = bpy.context.active_object
    tip.data.energy = 50
    tip.data.color = (0.35, 1.0, 0.85)

    bpy.ops.object.camera_add(location=(1.7, -2.1, 1.25))
    cam = bpy.context.active_object
    cam.rotation_euler = (math.radians(70), 0, math.radians(36))
    bpy.context.scene.camera = cam

    world = bpy.data.worlds.new("World")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (0.008, 0.012, 0.02, 1)
    bg.inputs[1].default_value = 0.4


def export_glb(path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")
    for obj in bpy.data.objects:
        if obj.type == "MESH":
            obj.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=str(path),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
    )


def main() -> None:
    clear_scene()
    build()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT_BLEND))
    export_glb(OUT_GLB)
    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    shutil.copy2(OUT_GLB, PUBLIC_DIR / "arcade_cabinet.glb")
    print(f"Exported {OUT_GLB}")
    print(f"Copied to {PUBLIC_DIR / 'arcade_cabinet.glb'}")


if __name__ == "__main__":
    main()
