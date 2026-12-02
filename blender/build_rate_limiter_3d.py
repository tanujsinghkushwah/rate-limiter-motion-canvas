"""
Builds a complete 90-second (2,700 frames @ 30 fps) 3D explainer animation in Blender 5.3
for the Rate Limiter (Token Bucket) video, synced to audio/audacity-labels.txt.

Run:
  /Applications/Blender.app/Contents/MacOS/Blender --background --python blender/build_rate_limiter_3d.py
"""

import math
import os
import bpy
from mathutils import Euler, Vector

FPS = 30
TOTAL_FRAMES = 2700  # 90.0 seconds

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BLEND_PATH = os.path.join(ROOT_DIR, "blender", "rate_limiter_3d.blend")
PREVIEW_DIR = os.path.join(ROOT_DIR, "blender", "previews")
RENDER_VIDEO_PATH = os.path.join(ROOT_DIR, "renders", "rate-limiter-3d-silent.mp4")

FONT_PATH = "/System/Library/Fonts/SFNS.ttf"

# Shared semantic palette matching motion/src/theme.ts
COLORS = {
    "bg": (0.014, 0.022, 0.055, 1.0),
    "surface": (0.028, 0.044, 0.095, 1.0),
    "surface_dark": (0.018, 0.028, 0.065, 1.0),
    "border": (0.08, 0.12, 0.24, 1.0),
    "text": (0.94, 0.96, 0.99, 1.0),
    "text_muted": (0.42, 0.50, 0.65, 1.0),
    "primary": (0.04, 0.52, 0.94, 1.0),   # Sky cyan (#38BDF8 linear-ish)
    "accent": (0.22, 0.26, 0.94, 1.0),    # Indigo (#818CF8)
    "success": (0.04, 0.68, 0.34, 1.0),   # Emerald (#34D399)
    "warning": (0.95, 0.54, 0.02, 1.0),   # Amber (#FBBF24)
    "danger": (0.92, 0.16, 0.16, 1.0),    # Coral red (#F87171)
}


def sec(t: float) -> int:
    return int(round(t * FPS))


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_material(
    name: str,
    base_color=(0.1, 0.1, 0.1, 1.0),
    metallic=0.2,
    roughness=0.35,
    emission_color=None,
    emission_strength=0.0,
    alpha=1.0,
    transmission=0.0,
):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = base_color
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Alpha"].default_value = alpha
    bsdf.inputs["Transmission Weight"].default_value = transmission
    if emission_color is not None:
        bsdf.inputs["Emission Color"].default_value = emission_color
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    if alpha < 1.0 or transmission > 0.0:
        mat.surface_render_method = "BLENDED" if hasattr(mat, "surface_render_method") else "DITHERED"
    return mat


def set_emission(mat, color, strength):
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Emission Color"].default_value = color
    bsdf.inputs["Emission Strength"].default_value = strength


def key_emission(mat, frame: int, color, strength: float):
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Emission Color"].default_value = color
    bsdf.inputs["Emission Strength"].default_value = strength
    bsdf.inputs["Emission Color"].keyframe_insert(data_path="default_value", frame=frame)
    bsdf.inputs["Emission Strength"].keyframe_insert(data_path="default_value", frame=frame)


def key_loc(obj, frame: int, loc):
    obj.location = loc
    obj.keyframe_insert(data_path="location", frame=frame)


def key_rot(obj, frame: int, rot_deg):
    obj.rotation_euler = Euler([math.radians(a) for a in rot_deg], "XYZ")
    obj.keyframe_insert(data_path="rotation_euler", frame=frame)


def key_scale(obj, frame: int, scale):
    if isinstance(scale, (int, float)):
        obj.scale = (scale, scale, scale)
    else:
        obj.scale = scale
    obj.keyframe_insert(data_path="scale", frame=frame)


def key_hide(obj, frame: int, hidden: bool):
    obj.hide_render = hidden
    obj.hide_viewport = hidden
    obj.keyframe_insert(data_path="hide_render", frame=frame)
    obj.keyframe_insert(data_path="hide_viewport", frame=frame)


def show_range(obj, start_f: int, end_f: int, pop_scale=1.0):
    """Makes object and all recursive children visible only in [start_f, end_f]."""
    targets = [obj] + list(obj.children_recursive)
    for t in targets:
        if start_f > 1:
            key_hide(t, 1, True)
        key_hide(t, max(1, start_f - 1), True)
        key_hide(t, start_f, False)
        key_hide(t, end_f, False)
        key_hide(t, min(TOTAL_FRAMES, end_f + 1), True)


def add_bevel(obj, width=0.04, segments=3):
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "NONE"


def create_box(name, size=(1, 1, 1), loc=(0, 0, 0), mat=None, bevel=0.05, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        add_bevel(obj, width=bevel, segments=3)
    if mat:
        obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def create_cylinder(name, radius=0.5, depth=1.0, loc=(0, 0, 0), rot=(0, 0, 0), vertices=48, mat=None, parent=None):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices, radius=radius, depth=depth, location=loc,
        rotation=[math.radians(a) for a in rot]
    )
    obj = bpy.context.active_object
    obj.name = name
    if mat:
        obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def create_pipe(name, p1, p2, radius=0.045, mat=None):
    curve_data = bpy.data.curves.new(name=name + "_Curve", type="CURVE")
    curve_data.dimensions = "3D"
    curve_data.bevel_depth = radius
    curve_data.bevel_resolution = 6
    spline = curve_data.splines.new("BEZIER")
    spline.bezier_points.add(1)
    bp0, bp1 = spline.bezier_points[0], spline.bezier_points[1]
    bp0.co = Vector(p1)
    bp1.co = Vector(p2)
    bp0.handle_left_type = "AUTO"
    bp0.handle_right_type = "AUTO"
    bp1.handle_left_type = "AUTO"
    bp1.handle_right_type = "AUTO"
    obj = bpy.data.objects.new(name, curve_data)
    bpy.context.collection.objects.link(obj)
    if mat:
        obj.data.materials.append(mat)
    return obj


def load_font():
    if os.path.exists(FONT_PATH):
        return bpy.data.fonts.load(FONT_PATH)
    return None


def create_text(
    name,
    body="",
    size=0.35,
    loc=(0, 0, 0),
    rot=(0, 0, 0),
    align_x="CENTER",
    align_y="CENTER",
    extrude=0.015,
    mat=None,
    font=None,
    parent=None,
):
    data = bpy.data.curves.new(name=name + "_Txt", type="FONT")
    data.body = body
    data.size = size
    data.align_x = align_x
    data.align_y = align_y
    data.extrude = extrude
    if font:
        data.font = font
    obj = bpy.data.objects.new(name, data)
    obj.location = loc
    obj.rotation_euler = Euler([math.radians(a) for a in rot], "XYZ")
    bpy.context.collection.objects.link(obj)
    if mat:
        obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def build_client_rig(name, loc, accent_color, font, label="Client", sublabel="API User"):
    root = bpy.data.objects.new(name, None)
    root.location = loc
    bpy.context.collection.objects.link(root)

    base_mat = make_material(f"{name}_Base", COLORS["surface"], metallic=0.35, roughness=0.35)
    trim_mat = make_material(f"{name}_Trim", accent_color, metallic=0.1, roughness=0.2,
                             emission_color=accent_color, emission_strength=1.8)
    screen_mat = make_material(f"{name}_Screen", COLORS["surface_dark"], metallic=0.1, roughness=0.15,
                               emission_color=accent_color, emission_strength=1.0)
    txt_mat = make_material(f"{name}_Txt", COLORS["text"], roughness=0.3,
                            emission_color=COLORS["text"], emission_strength=1.1)

    # Pedestal
    create_box(f"{name}_Pad", (2.2, 1.8, 0.26), (0, 0, 0.13), base_mat, bevel=0.06, parent=root)
    create_box(f"{name}_NeonRim", (2.24, 1.84, 0.06), (0, 0, 0.25), trim_mat, bevel=0.02, parent=root)

    # 3D Stylized Laptop
    create_box(f"{name}_LaptopBase", (1.25, 0.85, 0.08), (0, -0.08, 0.34), base_mat, bevel=0.02, parent=root)
    lid = create_box(f"{name}_LaptopLid", (1.22, 0.07, 0.82), (0, 0.35, 0.72), base_mat, bevel=0.02, parent=root)
    lid.rotation_euler = Euler((math.radians(-18), 0, 0), "XYZ")
    scr = create_box(f"{name}_LaptopScr", (1.06, 0.02, 0.66), (0, 0.31, 0.72), screen_mat, bevel=0.01, parent=root)
    scr.rotation_euler = Euler((math.radians(-18), 0, 0), "XYZ")

    # Floating label on front edge of pedestal
    create_text(f"{name}_Label", label, size=0.28, loc=(0, -1.18, 0.18), rot=(55, 0, 0),
                mat=txt_mat, font=font, parent=root)
    create_text(f"{name}_Sub", sublabel, size=0.17, loc=(0, -1.48, 0.08), rot=(55, 0, 0),
                mat=trim_mat, font=font, parent=root)

    return root, trim_mat


def build_server_rig(name, loc, font, sublabel="Backend Service"):
    root = bpy.data.objects.new(name, None)
    root.location = loc
    bpy.context.collection.objects.link(root)

    chassis_mat = make_material(f"{name}_Chassis", COLORS["surface"], metallic=0.45, roughness=0.3)
    trim_mat = make_material(f"{name}_Trim", COLORS["success"], metallic=0.1, roughness=0.2,
                             emission_color=COLORS["success"], emission_strength=1.8)
    blade_mat = make_material(f"{name}_Blade", COLORS["surface_dark"], metallic=0.5, roughness=0.25)
    led_mat = make_material(f"{name}_LED", COLORS["success"], emission_color=COLORS["success"], emission_strength=2.2)
    txt_mat = make_material(f"{name}_Txt", COLORS["text"], emission_color=COLORS["text"], emission_strength=1.1)

    # Pedestal + Rack Tower
    create_box(f"{name}_Pad", (2.3, 1.9, 0.26), (0, 0, 0.13), chassis_mat, bevel=0.06, parent=root)
    create_box(f"{name}_NeonRim", (2.34, 1.94, 0.06), (0, 0, 0.25), trim_mat, bevel=0.02, parent=root)
    create_box(f"{name}_Tower", (1.55, 1.15, 1.75), (0, 0.05, 1.15), chassis_mat, bevel=0.06, parent=root)

    # 3 stacked server blades + glowing LED strips
    for i, z_off in enumerate([0.65, 1.15, 1.65]):
        create_box(f"{name}_Blade{i}", (1.36, 0.12, 0.32), (0, -0.53, z_off), blade_mat, bevel=0.02, parent=root)
        create_box(f"{name}_LED{i}", (0.95, 0.04, 0.07), (0.08, -0.59, z_off), led_mat, bevel=0.01, parent=root)

    # 3D CPU Utilization Bar floating above/front of server
    cpu_track_mat = make_material(f"{name}_CpuTrack", COLORS["surface_dark"], roughness=0.4)
    cpu_fill_mat = make_material(f"{name}_CpuFill", COLORS["success"],
                                 emission_color=COLORS["success"], emission_strength=3.6)
    create_box(f"{name}_CpuTrack", (1.8, 0.16, 0.18), (0, -0.78, 2.28), cpu_track_mat, bevel=0.04, parent=root)
    cpu_fill = create_box(f"{name}_CpuFill", (1.72, 0.18, 0.13), (0, -0.79, 2.28), cpu_fill_mat, bevel=0.03, parent=root)
    cpu_txt = create_text(f"{name}_CpuTxt", "CPU: 24%", size=0.22, loc=(0, -0.82, 2.58), rot=(72, 0, 0),
                          mat=cpu_fill_mat, font=font, parent=root)

    create_text(f"{name}_Label", "Server", size=0.28, loc=(0, -1.25, 0.18), rot=(55, 0, 0),
                mat=txt_mat, font=font, parent=root)
    create_text(f"{name}_Sub", sublabel, size=0.17, loc=(0, -1.55, 0.08), rot=(55, 0, 0),
                mat=trim_mat, font=font, parent=root)

    return root, trim_mat, led_mat, cpu_fill, cpu_fill_mat, cpu_txt


def build_token_bucket_rig(name, loc, font):
    root = bpy.data.objects.new(name, None)
    root.location = loc
    bpy.context.collection.objects.link(root)

    pad_mat = make_material(f"{name}_Pad", COLORS["surface"], metallic=0.4, roughness=0.3)
    accent_mat = make_material(f"{name}_Accent", COLORS["accent"],
                               emission_color=COLORS["accent"], emission_strength=1.7)
    glass_mat = make_material(f"{name}_Glass", (0.45, 0.52, 1.0, 1.0), metallic=0.05, roughness=0.08,
                              alpha=0.22, transmission=0.65,
                              emission_color=COLORS["accent"], emission_strength=0.25)
    token_mat_base = COLORS["accent"]

    # Pedestal
    create_box(f"{name}_Pad", (2.6, 2.2, 0.28), (0, 0, 0.14), pad_mat, bevel=0.08, parent=root)
    create_box(f"{name}_NeonRim", (2.64, 2.24, 0.06), (0, 0, 0.27), accent_mat, bevel=0.02, parent=root)

    # Translucent Glass Bucket Cylinder (open-top look with glowing top & bottom rings)
    create_cylinder(f"{name}_BucketGlass", radius=0.82, depth=2.15, loc=(0, 0, 1.38),
                    vertices=48, mat=glass_mat, parent=root)
    # Glowing base ring & top rim torus
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.83, minor_radius=0.045, location=(0, 0, 0.34)
    )
    bot_ring = bpy.context.active_object
    bot_ring.name = f"{name}_BotRing"
    bot_ring.data.materials.append(accent_mat)
    bot_ring.parent = root

    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.83, minor_radius=0.045, location=(0, 0, 2.45)
    )
    top_ring = bpy.context.active_object
    top_ring.name = f"{name}_TopRing"
    top_ring.data.materials.append(accent_mat)
    top_ring.parent = root

    # 5 Stacked 3D Token Discs inside the glass bucket
    tokens = []
    token_zs = [0.55, 0.92, 1.29, 1.66, 2.03]
    for i, z in enumerate(token_zs):
        t_mat = make_material(f"{name}_TokenMat{i}", token_mat_base, metallic=0.2, roughness=0.18,
                              emission_color=token_mat_base, emission_strength=1.35)
        tok = create_cylinder(f"{name}_Token{i}", radius=0.62, depth=0.22, loc=(0, 0, z),
                              vertices=40, mat=t_mat, parent=root)
        add_bevel(tok, width=0.03, segments=2)
        tokens.append((tok, z))

    # Labels
    txt_mat = make_material(f"{name}_Txt", COLORS["text"], emission_color=COLORS["text"], emission_strength=1.1)
    create_text(f"{name}_Title", "Rate Limiter", size=0.28, loc=(0, -1.35, 0.18), rot=(55, 0, 0),
                mat=accent_mat, font=font, parent=root)
    count_txt = create_text(f"{name}_Count", "Tokens: 5 / 5", size=0.22, loc=(0, -1.68, 0.08), rot=(55, 0, 0),
                            mat=txt_mat, font=font, parent=root)

    # Energy shield disc in front of Rate Limiter for Scene 05 429 deflection
    shield_mat = make_material(f"{name}_ShieldMat", COLORS["danger"], alpha=0.35,
                               emission_color=COLORS["danger"], emission_strength=4.0)
    shield = create_cylinder(f"{name}_Shield", radius=1.15, depth=0.06, loc=(-1.45, 0, 1.25),
                             rot=(0, 90, 0), vertices=6, mat=shield_mat, parent=root)

    return root, accent_mat, tokens, token_zs, count_txt, shield


def create_packet(name, color, radius=0.18):
    mat = make_material(f"{name}_Mat", color, metallic=0.1, roughness=0.15,
                        emission_color=color, emission_strength=5.5)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=radius, location=(0, 0, -20))
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (1.35, 0.9, 0.9)
    obj.data.materials.append(mat)
    return obj


def animate_packet_travel(pkt, start_f, end_f, p1, p2):
    key_hide(pkt, 1, True)
    key_hide(pkt, max(1, start_f - 1), True)
    key_hide(pkt, start_f, False)
    key_loc(pkt, start_f, p1)
    key_loc(pkt, end_f, p2)
    key_hide(pkt, end_f + 1, True)


def setup_world_and_floor():
    world = bpy.data.worlds.new("StudioWorld")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = COLORS["bg"]
    bg.inputs["Strength"].default_value = 1.0

    # Reflective dark floor plane
    floor_mat = make_material("FloorMat", (0.012, 0.018, 0.042, 1.0), metallic=0.25, roughness=0.28)
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, -0.01))
    floor = bpy.context.active_object
    floor.name = "StudioFloor"
    floor.data.materials.append(floor_mat)

    # Subtle 3D architectural grid lines on floor
    grid_mat = make_material("GridMat", COLORS["border"], roughness=0.5,
                             emission_color=COLORS["border"], emission_strength=0.45)
    for x in range(-18, 19, 2):
        create_box(f"GridX_{x}", (0.025, 36.0, 0.006), (x, 0, 0.0), grid_mat, bevel=0.0)
    for y in range(-12, 13, 2):
        create_box(f"GridY_{y}", (36.0, 0.025, 0.006), (0, y, 0.0), grid_mat, bevel=0.0)

    # Studio 3-point lighting
    def add_area_light(name, loc, rot_deg, energy, size, color=(1, 1, 1)):
        ldata = bpy.data.lights.new(name=name, type="AREA")
        ldata.energy = energy
        ldata.size = size
        ldata.color = color
        lobj = bpy.data.objects.new(name, ldata)
        lobj.location = loc
        lobj.rotation_euler = Euler([math.radians(a) for a in rot_deg], "XYZ")
        bpy.context.collection.objects.link(lobj)
        return lobj

    add_area_light("KeyLight", (-6, -9, 10), (42, 0, -28), 900, 8.0, (0.92, 0.96, 1.0))
    add_area_light("FillLight", (8, -7, 7), (48, 0, 38), 420, 9.0, (0.65, 0.78, 1.0))
    add_area_light("RimLight", (0, 9, 8), (-45, 0, 0), 650, 12.0, (0.55, 0.65, 1.0))


def setup_camera_and_hud(font):
    cam_target = bpy.data.objects.new("CamTarget", None)
    cam_target.location = (0, 0, 0.9)
    bpy.context.collection.objects.link(cam_target)

    cam_data = bpy.data.cameras.new("MainCamera")
    cam_data.lens = 42.0
    cam_data.clip_end = 200.0
    cam = bpy.data.objects.new("MainCamera", cam_data)
    cam.location = (0, -12.5, 5.8)
    bpy.context.collection.objects.link(cam)

    track = cam.constraints.new(type="TRACK_TO")
    track.target = cam_target
    track.track_axis = "TRACK_NEGATIVE_Z"
    track.up_axis = "UP_Y"

    bpy.context.scene.camera = cam

    # Camera-locked HUD (stays razor-sharp regardless of 3D camera orbit/dolly)
    hud_root = bpy.data.objects.new("HUD_Root", None)
    hud_root.parent = cam
    hud_root.location = (0, 0, -4.0)
    bpy.context.collection.objects.link(hud_root)

    title_mat = make_material("HUD_TitleMat", COLORS["text"], emission_color=COLORS["text"], emission_strength=1.4)
    sub_mat = make_material("HUD_SubMat", COLORS["text_muted"], emission_color=COLORS["text_muted"], emission_strength=1.1)
    pill_bg_mat = make_material("HUD_PillBg", COLORS["surface_dark"], roughness=0.4, alpha=0.88)
    pill_border_mat = make_material("HUD_PillBorder", COLORS["accent"],
                                    emission_color=COLORS["accent"], emission_strength=2.2)

    title_txt = create_text("HUD_Title", "What if one user sends 10,000 requests?", size=0.145,
                            loc=(0, 0.88, 0), extrude=0.002, mat=title_mat, font=font, parent=hud_root)
    sub_txt = create_text("HUD_Sub", "1 client  •  no limits", size=0.075,
                          loc=(0, 0.72, 0), extrude=0.001, mat=sub_mat, font=font, parent=hud_root)

    # Bottom HUD status pill
    create_box("HUD_BottomPill", (1.65, 0.16, 0.02), (0, -0.82, -0.02), pill_bg_mat, bevel=0.02, parent=hud_root)
    create_box("HUD_BottomGlow", (1.67, 0.175, 0.01), (0, -0.82, -0.028), pill_border_mat, bevel=0.02, parent=hud_root)
    bottom_txt = create_text("HUD_BottomTxt", "Requests sent: 1", size=0.072,
                             loc=(0, -0.82, 0.005), extrude=0.001, mat=title_mat, font=font, parent=hud_root)

    # Floating HTTP status badge in HUD
    badge_txt = create_text("HUD_StatusBadge", "", size=0.088,
                            loc=(0, 0.59, 0.02), extrude=0.002, mat=pill_border_mat, font=font, parent=hud_root)

    return cam, cam_target, title_txt, sub_txt, bottom_txt, badge_txt, pill_border_mat


def setup_render_and_compositor():
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.eevee.taa_render_samples = 8
    scene.eevee.use_raytracing = False

    scene.render.resolution_x = 1920
    scene.render.resolution_y = 1080
    scene.render.resolution_percentage = 100
    scene.render.fps = FPS
    scene.frame_start = 1
    scene.frame_end = TOTAL_FRAMES
    scene.render.filepath = os.path.join(ROOT_DIR, "blender", "frames", "")
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 95

    # AgX / Standard color management for punchy neon colors
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"

    # Compositor Glare (Bloom) in Blender 5.3
    scene.use_nodes = True
    ng = bpy.data.node_groups.new("CompBloom", "CompositorNodeTree")
    ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    scene.compositing_node_group = ng
    rl = ng.nodes.new("CompositorNodeRLayers")
    glare = ng.nodes.new("CompositorNodeGlare")
    glare.inputs["Type"].default_value = "Bloom"
    glare.inputs["Threshold"].default_value = 1.2
    glare.inputs["Strength"].default_value = 0.55
    glare.inputs["Size"].default_value = 6
    comp = ng.nodes.new("NodeGroupOutput")
    ng.links.new(rl.outputs["Image"], glare.inputs["Image"])
    ng.links.new(glare.outputs["Image"], comp.inputs["Image"])


def build_animation():
    clear_scene()
    font = load_font()
    setup_world_and_floor()
    setup_render_and_compositor()
    cam, cam_target, title_txt, sub_txt, bottom_txt, badge_txt, pill_border_mat = setup_camera_and_hud(font)

    # ── Shared & Scene-Specific 3D Rigs ─────────────────────────────────────
    # Main horizontal architecture (used in S01, S03, S04, S05)
    client_main, client_trim = build_client_rig("ClientMain", (-4.8, 0, 0), COLORS["primary"], font, "Client", "Single User")
    server_main, srv_trim, srv_led, srv_cpu_fill, srv_cpu_mat, srv_cpu_txt = build_server_rig("ServerMain", (4.8, 0, 0), font, "Backend Service")

    # Secondary client for Scene 02 ("Other Users")
    client_other, _ = build_client_rig("ClientOther", (-4.8, -3.2, 0), COLORS["primary"], font, "Other Users", "Normal Traffic")

    # Rate Limiter + 3D Glass Token Bucket (centered at x=0)
    bucket_rig, rl_accent, tokens, token_zs, bucket_count_txt, shield = build_token_bucket_rig("RateLimiter3D", (0, 0, 0), font)

    # 3D Data Conduits (Pipes)
    pipe_mat = make_material("PipeMat", COLORS["border"], metallic=0.4, roughness=0.3,
                             emission_color=COLORS["primary"], emission_strength=0.4)
    pipe_direct = create_pipe("PipeDirect", (-3.6, 0, 0.65), (3.6, 0, 0.65), radius=0.05, mat=pipe_mat)
    pipe_in = create_pipe("PipeIn", (-3.6, 0, 0.65), (-1.35, 0, 0.65), radius=0.05, mat=pipe_mat)
    pipe_out = create_pipe("PipeOut", (1.35, 0, 0.65), (3.6, 0, 0.65), radius=0.05, mat=pipe_mat)
    pipe_other = create_pipe("PipeOther", (-3.6, -3.0, 0.65), (3.6, -0.4, 0.65), radius=0.04, mat=pipe_mat)

    # Scene 06 — 3D Hero Pillar Monoliths ("Fair.", "Protected.", "Predictable.")
    pillars_root = bpy.data.objects.new("PillarsRoot", None)
    bpy.context.collection.objects.link(pillars_root)
    pillar_specs = [
        ("Fair.", "No noisy neighbor", (-3.8, 0, 0), COLORS["primary"]),
        ("Protected.", "Floods stopped early", (0.0, 0, 0), COLORS["accent"]),
        ("Predictable.", "Steady backend load", (3.8, 0, 0), COLORS["success"]),
    ]
    pillar_objs = []
    for idx, (word, desc, ploc, pcol) in enumerate(pillar_specs):
        p_node = bpy.data.objects.new(f"Pillar_{idx}", None)
        p_node.location = ploc
        p_node.parent = pillars_root
        bpy.context.collection.objects.link(p_node)
        p_base_mat = make_material(f"PillarBase_{idx}", COLORS["surface"], metallic=0.35, roughness=0.28)
        p_col_mat = make_material(f"PillarCol_{idx}", pcol, emission_color=pcol, emission_strength=3.4)
        p_sub_mat = make_material(f"PillarSub_{idx}", COLORS["text_muted"], emission_color=COLORS["text_muted"], emission_strength=1.0)
        create_box(f"PillarBlock_{idx}", (2.9, 1.4, 1.8), (0, 0, 0.9), p_base_mat, bevel=0.08, parent=p_node)
        create_box(f"PillarRim_{idx}", (2.96, 1.46, 0.08), (0, 0, 1.82), p_col_mat, bevel=0.02, parent=p_node)
        create_text(f"PillarWord_{idx}", word, size=0.42, loc=(0, -0.76, 1.15), rot=(72, 0, 0),
                    mat=p_col_mat, font=font, parent=p_node)
        create_text(f"PillarDesc_{idx}", desc, size=0.20, loc=(0, -0.78, 0.65), rot=(72, 0, 0),
                    mat=p_sub_mat, font=font, parent=p_node)
        pillar_objs.append(p_node)

    # ── Visibility Windows Across 6 Scenes (Frames 1..2700) ─────────────────
    # S01: 1..240 (0-8s)
    # S02: 241..600 (8-20s)
    # S03: 601..900 (20-30s)
    # S04: 901..1800 (30-60s)
    # S05: 1801..2250 (60-75s)
    # S06: 2251..2700 (75-90s)

    show_range(client_main, 1, 2250)
    show_range(server_main, 1, 2250)
    show_range(client_other, 241, 600)
    show_range(pipe_other, 241, 600)
    show_range(pipe_direct, 1, 600)
    show_range(pipe_in, 601, 2250)
    show_range(pipe_out, 601, 2250)
    show_range(bucket_rig, 601, 2250)
    show_range(shield, 1801, 2060)
    key_hide(shield, 601, True)
    show_range(pillars_root, 2251, 2700)

    # ── Camera Choreography (Smooth 3D Orbits & Dollies) ────────────────────
    # S01: Wide establishing -> gentle push toward Server without clipping Client/Server
    key_loc(cam, 1, (0, -16.2, 6.2))
    key_loc(cam_target, 1, (0, 0, 0.7))
    key_loc(cam, 50, (0, -15.4, 5.9))
    key_loc(cam_target, 50, (0, 0, 0.7))
    key_loc(cam, 225, (1.2, -14.2, 5.5))
    key_loc(cam_target, 225, (1.4, 0, 0.8))

    # S02: Low dramatic angle showing Heavy Client + Other Users + spiking Server
    key_loc(cam, 241, (-1.2, -16.2, 6.8))
    key_loc(cam_target, 241, (0.0, -1.0, 0.8))
    key_loc(cam, 420, (1.8, -14.2, 5.8))
    key_loc(cam_target, 420, (2.2, -0.5, 1.1))
    key_loc(cam, 585, (0.0, -15.8, 6.4))
    key_loc(cam_target, 585, (0.0, -0.8, 0.8))

    # S03: Rate Limiter drops into center -> smooth push-in
    key_loc(cam, 601, (0, -15.6, 6.0))
    key_loc(cam_target, 601, (0, 0, 0.8))
    key_loc(cam, 645, (0, -15.0, 5.7))
    key_loc(cam, 890, (0, -10.8, 4.4))
    key_loc(cam_target, 890, (0, 0, 0.85))

    # Rate Limiter drop-in animation in S03
    key_loc(bucket_rig, 601, (0, 0, 3.5))
    key_scale(bucket_rig, 601, 0.55)
    key_loc(bucket_rig, 648, (0, 0, 0.0))
    key_scale(bucket_rig, 648, 1.0)

    # S04: Close-up 3/4 orbit around the translucent 3D glass Token Bucket
    key_loc(cam, 901, (-1.5, -11.0, 4.7))
    key_loc(cam_target, 901, (0, 0, 1.05))
    key_loc(cam, 1200, (1.6, -10.6, 4.6))
    key_loc(cam_target, 1200, (0.2, 0, 1.05))
    key_loc(cam, 1500, (-1.0, -11.2, 4.7))
    key_loc(cam_target, 1500, (0.5, 0, 1.05))
    key_loc(cam, 1790, (-1.8, -10.4, 4.4))
    key_loc(cam_target, 1790, (-0.3, 0, 1.05))

    # S05: Dramatic gate close-up on 429 shield impacts -> pull back on 200 OK recovery
    key_loc(cam, 1801, (-2.2, -10.8, 4.6))
    key_loc(cam_target, 1801, (-0.4, 0, 1.05))
    key_loc(cam, 2040, (-1.8, -11.0, 4.6))
    key_loc(cam_target, 2040, (-0.3, 0, 1.05))
    key_loc(cam, 2110, (0.4, -14.8, 5.6))
    key_loc(cam_target, 2110, (0.3, 0, 0.8))
    key_loc(cam, 2245, (0.0, -15.2, 5.8))
    key_loc(cam_target, 2245, (0, 0, 0.8))

    # S06: Hero sweep across Fair. Protected. Predictable.
    key_loc(cam, 2251, (-1.8, -15.8, 5.2))
    key_loc(cam_target, 2251, (0, 0, 0.85))
    key_loc(cam, 2430, (0.0, -14.8, 4.8))
    key_loc(cam_target, 2430, (0, 0, 0.85))
    key_loc(cam, 2690, (0.0, -13.8, 4.5))
    key_loc(cam_target, 2690, (0, 0, 0.85))

    # Pillar sequential pop-in in S06
    for idx, p_node in enumerate(pillar_objs):
        pf = 2285 + idx * 38
        key_scale(p_node, 2251, 0.01)
        key_scale(p_node, pf, 0.01)
        key_scale(p_node, pf + 14, 1.06)
        key_scale(p_node, pf + 22, 1.0)

    # ── Server Health & CPU Bar Keyframes ───────────────────────────────────
    def set_server_state(frame, color, cpu_pct):
        key_emission(srv_trim, frame, color, 3.4)
        key_emission(srv_led, frame, color, 4.5)
        key_emission(srv_cpu_mat, frame, color, 3.6)
        ratio = max(0.08, cpu_pct / 100.0)
        key_scale(srv_cpu_fill, frame, (ratio, 1.0, 1.0))
        key_loc(srv_cpu_fill, frame, (-(1.0 - ratio) * 0.86, -0.79, 2.28))

    # S01 healthy -> warning -> overloaded
    set_server_state(1, COLORS["success"], 22)
    set_server_state(60, COLORS["success"], 26)
    set_server_state(120, COLORS["warning"], 72)
    set_server_state(175, COLORS["danger"], 98)
    # S02 spike to 100%
    set_server_state(241, COLORS["warning"], 35)
    set_server_state(300, COLORS["warning"], 78)
    set_server_state(365, COLORS["danger"], 100)
    set_server_state(590, COLORS["danger"], 100)
    # S03-S05 calm & protected
    set_server_state(601, COLORS["success"], 22)
    set_server_state(901, COLORS["success"], 24)
    set_server_state(1801, COLORS["success"], 18)
    set_server_state(2245, COLORS["success"], 20)

    # Server overload shake in S01 & S02
    key_loc(server_main, 1, (4.8, 0, 0))
    for i, dx in enumerate([-0.14, 0.14, -0.1, 0.1, 0.0]):
        key_loc(server_main, 174 + i * 3, (4.8 + dx, 0, 0))
    key_loc(server_main, 360, (4.8, 0, 0))
    for i, dx in enumerate([-0.18, 0.18, -0.12, 0.12, 0.0]):
        key_loc(server_main, 363 + i * 3, (4.8 + dx, 0, 0))

    # ── Token Bucket State Keyframes (S04 & S05) ────────────────────────────
    # Track token visibility/position per event:
    # S04 starts with 5 tokens (indices 0..4 visible)
    # Burst 1 (4 requests): spend idx 4, 3, 2, 1 at frames 1135, 1205, 1275, 1345
    # Refill 2 tokens: spawn idx 1 at 1445, idx 2 at 1505
    # Drain 3 tokens: spend idx 2, 1, 0 at frames 1575, 1640, 1705 -> 0/5!
    # S05 starts at 0/5 -> refills idx 0 at frame 2065 -> spends idx 0 at 2125
    token_events = [
        # (token_idx, frame, action: 'show'|'consume'|'spawn')
        (4, 1135, "consume"),
        (3, 1205, "consume"),
        (2, 1275, "consume"),
        (1, 1345, "consume"),
        (1, 1445, "spawn"),
        (2, 1505, "spawn"),
        (2, 1575, "consume"),
        (1, 1640, "consume"),
        (0, 1705, "consume"),
        (0, 2065, "spawn"),
        (0, 2125, "consume"),
    ]

    # Initialize all 5 tokens visible from S03..S04 start
    for idx, (tok, z) in enumerate(tokens):
        key_hide(tok, 1, True)
        key_hide(tok, 600, True)
        key_hide(tok, 601, False)
        key_loc(tok, 601, (0, 0, z))
        key_scale(tok, 601, 1.0)

    for idx, f, act in token_events:
        tok, z = tokens[idx]
        if act == "consume":
            key_loc(tok, f, (0, 0, z))
            key_scale(tok, f, 1.0)
            key_hide(tok, f, False)
            key_loc(tok, f + 10, (0, 0, z + 0.65))
            key_scale(tok, f + 10, 0.05)
            key_hide(tok, f + 11, True)
        elif act == "spawn":
            key_hide(tok, f - 1, True)
            key_hide(tok, f, False)
            key_loc(tok, f, (0, 0, z + 0.9))
            key_scale(tok, f, 0.2)
            key_loc(tok, f + 10, (0, 0, z))
            key_scale(tok, f + 10, 1.05)
            key_scale(tok, f + 14, 1.0)

    # Bucket border color: indigo when >0 tokens, coral red when 0 tokens
    key_emission(rl_accent, 601, COLORS["accent"], 1.7)
    key_emission(rl_accent, 1705, COLORS["accent"], 1.7)
    key_emission(rl_accent, 1715, COLORS["danger"], 2.2)
    key_emission(rl_accent, 2060, COLORS["danger"], 2.2)
    key_emission(rl_accent, 2070, COLORS["accent"], 1.7)

    # ── Request Capsule Animations ──────────────────────────────────────────
    # S01: 1 normal packet + 14 flood packets
    p0 = create_packet("S01_OK", COLORS["primary"], radius=0.2)
    animate_packet_travel(p0, 24, 46, (-3.6, 0, 0.65), (3.6, 0, 0.65))
    for i in range(14):
        col = COLORS["danger"] if i > 8 else COLORS["warning"]
        pkt = create_packet(f"S01_Flood_{i}", col, radius=0.14)
        sf = 54 + i * 8
        y_off = ((i % 5) - 2) * 0.22
        animate_packet_travel(pkt, sf, sf + 16, (-3.6, y_off, 0.65), (3.6, y_off * 1.2, 0.65))

    # S02: 10 flood packets + 1 normal user packet that stalls & turns red
    for i in range(10):
        col = COLORS["danger"] if i > 4 else COLORS["warning"]
        pkt = create_packet(f"S02_Flood_{i}", col, radius=0.14)
        sf = 265 + i * 9
        animate_packet_travel(pkt, sf, sf + 18, (-3.6, 0, 0.65), (3.6, 0, 0.65))
    norm_pkt = create_packet("S02_Normal", COLORS["primary"], radius=0.19)
    key_hide(norm_pkt, 1, True)
    key_hide(norm_pkt, 369, True)
    key_hide(norm_pkt, 370, False)
    key_loc(norm_pkt, 370, (-3.6, -3.0, 0.65))
    key_loc(norm_pkt, 415, (0.0, -1.7, 0.65))
    key_scale(norm_pkt, 415, 1.0)
    key_scale(norm_pkt, 445, 0.05)
    key_hide(norm_pkt, 446, True)

    # S03: 2 sample allowed requests
    for i, sf in enumerate([680, 745]):
        pkt = create_packet(f"S03_OK_{i}", COLORS["primary"], radius=0.2)
        animate_packet_travel(pkt, sf, sf + 36, (-3.6, 0, 0.65), (3.6, 0, 0.65))

    # S04: 4 burst requests + 3 drain requests
    s04_starts = [1120, 1190, 1260, 1330, 1560, 1625, 1690]
    for i, sf in enumerate(s04_starts):
        pkt = create_packet(f"S04_REQ_{i}", COLORS["primary"], radius=0.2)
        animate_packet_travel(pkt, sf, sf + 34, (-3.6, 0, 0.65), (3.6, 0, 0.65))

    # S05: 3 rejected requests bouncing off the energy shield + 1 recovered 200 OK
    for i, sf in enumerate([1835, 1905, 1975]):
        pkt = create_packet(f"S05_REJ_{i}", COLORS["danger"], radius=0.2)
        key_hide(pkt, 1, True)
        key_hide(pkt, sf - 1, True)
        key_hide(pkt, sf, False)
        key_loc(pkt, sf, (-3.6, 0, 0.65))
        key_loc(pkt, sf + 14, (-1.55, 0, 0.65))  # hits shield
        key_loc(pkt, sf + 30, (-2.9, -1.1, 1.4))  # ricochets backward
        key_scale(pkt, sf + 14, 1.2)
        key_scale(pkt, sf + 30, 0.1)
        key_hide(pkt, sf + 31, True)

    rec_pkt = create_packet("S05_Recover", COLORS["success"], radius=0.22)
    animate_packet_travel(rec_pkt, 2110, 2150, (-3.6, 0, 0.65), (3.6, 0, 0.65))

    # ── Dynamic Per-Frame HUD Handler (Saved inside .blend via driver/script) ─
    hud_script = bpy.data.texts.new("hud_updater.py")
    hud_script.from_string('''import bpy

def update_hud(scene):
    f = scene.frame_current
    title = bpy.data.objects.get("HUD_Title")
    sub = bpy.data.objects.get("HUD_Sub")
    bottom = bpy.data.objects.get("HUD_BottomTxt")
    badge = bpy.data.objects.get("HUD_StatusBadge")
    if not (title and sub and bottom and badge):
        return

    if f <= 240:
        title.data.body = "What if one user sends 10,000 requests?"
        sub.data.body = "1 client  •  no limits"
        t = max(0.0, min(1.0, (f - 48) / 120.0))
        req = int(round(1 + 9999 * (t ** 2.4)))
        bottom.data.body = f"Requests sent: {req:,}"
        badge.data.body = ""
    elif f <= 600:
        title.data.body = "Your backend gets overwhelmed."
        sub.data.body = "One flood hurts every user"
        if f < 450:
            bottom.data.body = "CPU: 100%  •  Database stalled"
        else:
            bottom.data.body = "CPU: 100%  •  Other users time out"
        badge.data.body = "503 Service Unavailable" if f >= 365 else ""
        srv_cpu = bpy.data.objects.get("ServerMain_CpuTxt")
        if srv_cpu:
            pct = 35 if f < 250 else min(100, int(35 + 65 * ((f - 250) / 115.0)))
            srv_cpu.data.body = f"CPU: {pct}%"
    elif f <= 900:
        title.data.body = "Add a Rate Limiter."
        sub.data.body = "A gatekeeper that decides which requests get through"
        bottom.data.body = "Client  →  Rate Limiter  →  Backend Service"
        badge.data.body = "200 OK" if (716 <= f <= 740 or 781 <= f <= 805) else ""
        srv_cpu = bpy.data.objects.get("ServerMain_CpuTxt")
        if srv_cpu:
            srv_cpu.data.body = "CPU: 22%"
    elif f <= 1800:
        title.data.body = "How it works: Token Bucket"
        sub.data.body = "Capacity: 5 tokens  •  Refill: +1 token / sec"
        # Compute live token count
        cnt = 5
        for cf in (1135, 1205, 1275, 1345):
            if f >= cf: cnt -= 1
        for sf in (1445, 1505):
            if f >= sf: cnt += 1
        for df in (1575, 1640, 1705):
            if f >= df: cnt -= 1
        btxt = bpy.data.objects.get("RateLimiter3D_Count")
        if btxt:
            btxt.data.body = f"Tokens: {cnt} / 5"
        if f < 1120:
            bottom.data.body = "1 request = 1 token  →  200 OK"
        elif f < 1410:
            bottom.data.body = "Short burst: 4 requests spend 4 tokens"
        elif f < 1550:
            bottom.data.body = "Steady refill: +1 token every second"
        elif f < 1710:
            bottom.data.body = "Heavy burst drains remaining tokens..."
        else:
            bottom.data.body = "Bucket: 0 / 5 tokens — empty!"
        badge.data.body = "200 OK" if any(cf <= f <= cf + 18 for cf in (1154, 1224, 1294, 1364, 1594, 1659, 1724)) else ""
        srv_cpu = bpy.data.objects.get("ServerMain_CpuTxt")
        if srv_cpu:
            srv_cpu.data.body = "CPU: 24%"
    elif f <= 2250:
        title.data.body = "Bucket empty = Rejected"
        sub.data.body = "Excess requests stop before reaching your server"
        cnt = 1 if (2065 <= f < 2125) else 0
        btxt = bpy.data.objects.get("RateLimiter3D_Count")
        if btxt:
            btxt.data.body = f"Tokens: {cnt} / 5"
        if f < 2060:
            bottom.data.body = "Bucket empty (0 / 5)  →  429 Too Many Requests"
        elif f < 2160:
            bottom.data.body = "1 token refills  →  next request passes (200 OK)"
        else:
            bottom.data.body = "Floods stop at the gate. Server stays healthy."
        if any(rf <= f <= rf + 22 for rf in (1849, 1919, 1989)):
            badge.data.body = "429 Too Many Requests"
        elif 2150 <= f <= 2180:
            badge.data.body = "200 OK"
        else:
            badge.data.body = ""
        srv_cpu = bpy.data.objects.get("ServerMain_CpuTxt")
        if srv_cpu:
            srv_cpu.data.body = "CPU: 18%"
    else:
        title.data.body = "Fair.  Protected.  Predictable."
        sub.data.body = "A rate limiter decides which requests get through"
        bottom.data.body = "Token Bucket  •  HTTP 429"
        badge.data.body = ""

bpy.app.handlers.frame_change_pre.clear()
bpy.app.handlers.frame_change_pre.append(update_hud)
''')
    hud_script.use_module = True

    # Execute once so handlers register immediately and save .blend
    exec(hud_script.as_string(), {"__name__": "__main__"})
    os.makedirs(os.path.dirname(BLEND_PATH), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=BLEND_PATH)
    print(f"Saved 3D project to {BLEND_PATH}")


if __name__ == "__main__":
    build_animation()
