"""Build a reference-guided, rigged avatar and export its Blender source and GLB.

Run from the repository root with Blender 5.x:
    blender --background --python scripts/build_character.py

The generated face is a procedural likeness study, not a production sculpt.
The packed photo references are included in the Blender source for artist review.
"""
import json
import math
import os
import struct
from pathlib import Path

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[1]
CHARACTER_DIR = ROOT / "public" / "models" / "character"
REFERENCE_DIR = CHARACTER_DIR / "references"
SOURCE_DIR = ROOT / "models" / "character-source"
BLEND_PATH = SOURCE_DIR / "jaswanth.blend"
GLB_PATH = CHARACTER_DIR / "jaswanth.glb"
REFERENCE_FILES = sorted(REFERENCE_DIR.glob("reference-*.jpeg"))
EXPECTED_CLIPS = {
    "Idle",
    "Walk",
    "Run",
    "Turn",
    "LookAround",
    "Interact",
    "Wave",
}

if len(REFERENCE_FILES) != 7:
    raise RuntimeError(
        f"Expected the seven supplied reference photos in {REFERENCE_DIR}; "
        f"found {len(REFERENCE_FILES)}."
    )

SOURCE_DIR.mkdir(parents=True, exist_ok=True)
CHARACTER_DIR.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.render.fps = 30
bpy.context.scene.unit_settings.system = "METRIC"


def make_material(name, color, roughness, metallic=0.0, subsurface=0.0):
    material = bpy.data.materials.new(name)
    material.diffuse_color = (*color, 1.0)
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1.0)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = metallic
    if "Subsurface Weight" in shader.inputs:
        shader.inputs["Subsurface Weight"].default_value = subsurface
    return material


SKIN = make_material("Warm brown skin", (0.36, 0.19, 0.12), 0.48, subsurface=0.07)
HAIR = make_material("Black wavy hair", (0.012, 0.009, 0.008), 0.78)
FACIAL_HAIR = make_material("Dark facial hair", (0.025, 0.018, 0.015), 0.84)
SHIRT = make_material("Red cotton shirt", (0.62, 0.018, 0.028), 0.78)
SHIRT_DARK = make_material("Shirt details", (0.28, 0.008, 0.014), 0.7)
TROUSERS = make_material("Charcoal trousers", (0.045, 0.052, 0.062), 0.84)
SHOE = make_material("Black sneaker upper", (0.018, 0.02, 0.022), 0.58)
SOLE = make_material("White sneaker sole", (0.82, 0.84, 0.85), 0.7)
METAL = make_material("Watch steel", (0.38, 0.41, 0.44), 0.28, metallic=0.86)
WATCH_FACE = make_material("Watch face", (0.012, 0.024, 0.035), 0.25, metallic=0.45)
BRACELET = make_material("Dark bracelet", (0.035, 0.026, 0.022), 0.5)
EYE_WHITE = make_material("Eye whites", (0.78, 0.72, 0.64), 0.42)
EYE_DARK = make_material("Dark brown eyes", (0.035, 0.018, 0.012), 0.26)


BONE_SPECS = [
    ("root", (0, 0, 0.02), (0, 0, 0.18), None, False),
    ("pelvis", (0, 0, 0.76), (0, 0, 0.98), "root", True),
    ("spine", (0, 0, 0.94), (0, 0, 1.2), "pelvis", True),
    ("chest", (0, 0, 1.2), (0, 0, 1.43), "spine", True),
    ("neck", (0, 0, 1.43), (0, 0, 1.57), "chest", True),
    ("head", (0, 0, 1.55), (0, 0, 1.87), "neck", True),
]

for side, sign in (("L", 1), ("R", -1)):
    shoulder = sign * 0.24
    elbow = sign * 0.31
    wrist = sign * 0.32
    hip = sign * 0.12
    knee = sign * 0.125
    BONE_SPECS.extend(
        [
            (f"clavicle.{side}", (0, 0, 1.4), (shoulder, 0, 1.39), "chest", True),
            (
                f"upper_arm.{side}",
                (shoulder, 0, 1.39),
                (elbow, 0, 1.12),
                f"clavicle.{side}",
                True,
            ),
            (
                f"forearm.{side}",
                (elbow, 0, 1.12),
                (wrist, 0, 0.89),
                f"upper_arm.{side}",
                True,
            ),
            (
                f"hand.{side}",
                (wrist, 0, 0.89),
                (wrist, -0.07, 0.78),
                f"forearm.{side}",
                True,
            ),
            (f"thigh.{side}", (hip, 0, 0.87), (knee, 0, 0.49), "pelvis", True),
            (
                f"shin.{side}",
                (knee, 0, 0.49),
                (knee, 0, 0.13),
                f"thigh.{side}",
                True,
            ),
            (
                f"foot.{side}",
                (knee, 0, 0.13),
                (knee, -0.2, 0.07),
                f"shin.{side}",
                True,
            ),
            (
                f"toe.{side}",
                (knee, -0.2, 0.07),
                (knee, -0.31, 0.07),
                f"foot.{side}",
                True,
            ),
        ]
    )
    for finger, offset in (("index", -0.045), ("middle", -0.015), ("ring", 0.015), ("pinky", 0.045)):
        base_x = wrist + sign * offset
        BONE_SPECS.extend(
            [
                (
                    f"{finger}.01.{side}",
                    (base_x, -0.04, 0.81),
                    (base_x, -0.045, 0.75),
                    f"hand.{side}",
                    True,
                ),
                (
                    f"{finger}.02.{side}",
                    (base_x, -0.045, 0.75),
                    (base_x, -0.055, 0.71),
                    f"{finger}.01.{side}",
                    True,
                ),
            ]
        )
    BONE_SPECS.extend(
        [
            (
                f"thumb.01.{side}",
                (wrist + sign * 0.05, -0.01, 0.84),
                (wrist + sign * 0.09, -0.035, 0.8),
                f"hand.{side}",
                True,
            ),
            (
                f"thumb.02.{side}",
                (wrist + sign * 0.09, -0.035, 0.8),
                (wrist + sign * 0.1, -0.05, 0.76),
                f"thumb.01.{side}",
                True,
            ),
        ]
    )


def create_armature():
    armature_data = bpy.data.armatures.new("Jaswanth humanoid skeleton")
    armature = bpy.data.objects.new("Jaswanth_Rig", armature_data)
    bpy.context.collection.objects.link(armature)
    bpy.context.view_layer.objects.active = armature
    armature.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")

    for bone in list(armature_data.edit_bones):
        armature_data.edit_bones.remove(bone)

    edit_bones = {}
    for name, head, tail, parent_name, deform in BONE_SPECS:
        bone = armature_data.edit_bones.new(name)
        bone.head = head
        bone.tail = tail
        bone.use_deform = deform
        if parent_name:
            bone.parent = edit_bones[parent_name]
        edit_bones[name] = bone

    bpy.ops.object.mode_set(mode="OBJECT")
    armature.show_in_front = True
    armature.display_type = "WIRE"
    armature.data.display_type = "OCTAHEDRAL"
    return armature


ARMATURE = create_armature()
PARTS = []


def finish_part(obj, name, material, bone_name, smooth=True):
    obj.name = name
    obj.data.materials.append(material)
    if smooth:
        for polygon in obj.data.polygons:
            polygon.use_smooth = True
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    group = obj.vertex_groups.new(name=bone_name)
    group.add(list(range(len(obj.data.vertices))), 1.0, "REPLACE")
    PARTS.append(obj)
    return obj


def add_sphere(name, location, scale, material, bone_name, segments=32, rings=20):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=segments, ring_count=rings, location=location
    )
    obj = bpy.context.object
    obj.scale = scale
    return finish_part(obj, name, material, bone_name)


def add_capsule(name, start, end, radius, material, bone_name):
    start = Vector(start)
    end = Vector(end)
    axis = end - start
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=24, ring_count=16, location=(start + end) / 2
    )
    obj = bpy.context.object
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(axis.normalized())
    obj.scale = (radius, radius, axis.length / 2 + radius)
    return finish_part(obj, name, material, bone_name)


def add_cylinder(name, location, radius, depth, material, bone_name, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=32, radius=radius, depth=depth, location=location, rotation=rotation
    )
    return finish_part(bpy.context.object, name, material, bone_name)


def add_box(name, location, dimensions, material, bone_name, bevel=0.025):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        modifier = obj.modifiers.new("Soft garment edges", "BEVEL")
        modifier.width = bevel
        modifier.segments = 3
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=modifier.name)
    return finish_part(obj, name, material, bone_name, smooth=False)


def add_torus(name, location, major_radius, minor_radius, material, bone_name, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=32,
        minor_segments=10,
        major_radius=major_radius,
        minor_radius=minor_radius,
        location=location,
        rotation=rotation,
    )
    return finish_part(bpy.context.object, name, material, bone_name)


def add_lathed_head():
    profile = [
        (1.57, 0.055, 0.07),
        (1.6, 0.095, 0.092),
        (1.65, 0.12, 0.105),
        (1.71, 0.137, 0.115),
        (1.78, 0.14, 0.12),
        (1.84, 0.128, 0.113),
        (1.89, 0.095, 0.09),
        (1.92, 0.045, 0.05),
    ]
    sides = 32
    vertices = []
    faces = []
    for z, radius_x, radius_y in profile:
        for index in range(sides):
            angle = 2 * math.pi * index / sides
            vertices.append(
                (radius_x * math.cos(angle), radius_y * math.sin(angle), z)
            )
    for ring in range(len(profile) - 1):
        for side in range(sides):
            a = ring * sides + side
            b = ring * sides + (side + 1) % sides
            faces.append((a, b, b + sides, a + sides))
    faces.append(tuple(range(sides - 1, -1, -1)))
    faces.append(tuple((len(profile) - 1) * sides + i for i in range(sides)))
    mesh = bpy.data.meshes.new("Custom tapered face mesh")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new("Face", mesh)
    bpy.context.collection.objects.link(obj)
    return finish_part(obj, "Face", SKIN, "head")


def add_curve(name, points, radius, material, bone_name):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 8
    curve.bevel_depth = radius
    curve.bevel_resolution = 3
    spline = curve.splines.new("BEZIER")
    spline.bezier_points.add(len(points) - 1)
    for point, coordinate in zip(spline.bezier_points, points):
        point.co = coordinate
        point.handle_left_type = "AUTO"
        point.handle_right_type = "AUTO"
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.convert(target="MESH")
    return finish_part(bpy.context.object, name, material, bone_name)


def create_photo_references():
    for index, image_path in enumerate(REFERENCE_FILES):
        image = bpy.data.images.load(str(image_path), check_existing=True)
        image.pack()
        bpy.ops.object.empty_add(
            type="IMAGE",
            location=(-3.0 + (index % 4) * 1.05, 0.65, 1.05 + (index // 4) * 1.05),
            rotation=(math.pi / 2, 0, 0),
        )
        reference = bpy.context.object
        reference.name = f"Photo reference {index + 1:02d}"
        reference.data = image
        reference.empty_display_size = 0.9
        reference.color[3] = 0.8


def build_body():
    add_sphere("Pelvis garment", (0, 0, 0.88), (0.205, 0.125, 0.15), TROUSERS, "pelvis")
    add_sphere("Shirt torso", (0, 0.0, 1.18), (0.245, 0.135, 0.265), SHIRT, "spine")
    add_sphere("Shirt chest", (0, 0.0, 1.38), (0.265, 0.145, 0.17), SHIRT, "chest")
    add_capsule("Neck", (0, 0, 1.43), (0, 0, 1.59), 0.068, SKIN, "neck")
    add_lathed_head()

    # Face details are shaped to the supplied frontal and three-quarter references.
    add_sphere("Left ear", (-0.137, 0.0, 1.72), (0.035, 0.04, 0.055), SKIN, "head")
    add_sphere("Right ear", (0.137, 0.0, 1.72), (0.035, 0.04, 0.055), SKIN, "head")
    for side in (-1, 1):
        x = side * 0.052
        add_sphere("Eye white", (x, -0.105, 1.733), (0.024, 0.015, 0.017), EYE_WHITE, "head")
        add_sphere("Iris", (x, -0.119, 1.733), (0.011, 0.008, 0.012), EYE_DARK, "head")
        add_capsule(
            "Eyebrow",
            (x - 0.028, -0.109, 1.766),
            (x + 0.025, -0.108, 1.77),
            0.008,
            FACIAL_HAIR,
            "head",
        )
        add_sphere(
            "Moustache",
            (side * 0.025, -0.128, 1.657),
            (0.033, 0.012, 0.012),
            FACIAL_HAIR,
            "head",
        )
        add_sphere(
            "Beard side",
            (side * 0.062, -0.082, 1.625),
            (0.033, 0.03, 0.052),
            FACIAL_HAIR,
            "head",
        )
    add_sphere("Nose bridge", (0, -0.113, 1.698), (0.019, 0.032, 0.045), SKIN, "head")
    add_sphere("Nose tip", (0, -0.143, 1.676), (0.027, 0.026, 0.019), SKIN, "head")
    add_sphere("Short beard", (0, -0.089, 1.605), (0.071, 0.031, 0.033), FACIAL_HAIR, "head")
    add_curve(
        "Wavy front hair detail",
        [(-0.11, -0.095, 1.84), (-0.055, -0.126, 1.865), (0.005, -0.13, 1.84), (0.07, -0.11, 1.86)],
        0.016,
        HAIR,
        "head",
    )
    add_sphere("Hair cap", (0, 0.005, 1.87), (0.145, 0.135, 0.105), HAIR, "head")
    for x, z, size in [
        (-0.105, 1.83, 0.055),
        (-0.06, 1.89, 0.058),
        (0.0, 1.91, 0.055),
        (0.065, 1.89, 0.058),
        (0.11, 1.84, 0.05),
    ]:
        add_sphere("Wavy hair lock", (x, -0.07, z), (size, size * 0.8, size), HAIR, "head", 20, 14)

    # Shirt placket, buttons, collar, pocket and rolled cuffs.
    add_box("Button placket", (0, -0.137, 1.19), (0.035, 0.012, 0.39), SHIRT_DARK, "chest", 0.006)
    for z in (1.04, 1.12, 1.20, 1.28, 1.36):
        add_sphere("Shirt button", (0, -0.148, z), (0.009, 0.006, 0.009), METAL, "chest", 12, 8)
    add_box("Chest pocket", (0.14, -0.13, 1.31), (0.075, 0.018, 0.09), SHIRT_DARK, "chest", 0.01)
    add_capsule("Left collar", (-0.09, -0.125, 1.46), (0, -0.16, 1.39), 0.026, SHIRT, "chest")
    add_capsule("Right collar", (0.09, -0.125, 1.46), (0, -0.16, 1.39), 0.026, SHIRT, "chest")

    for side, sign in (("L", 1), ("R", -1)):
        shoulder_x = sign * 0.24
        elbow_x = sign * 0.31
        wrist_x = sign * 0.32
        add_capsule(
            f"Rolled shirt sleeve {side}",
            (shoulder_x, 0, 1.39),
            (elbow_x, 0, 1.08),
            0.072,
            SHIRT,
            f"upper_arm.{side}",
        )
        add_cylinder(
            f"Rolled cuff {side}",
            (elbow_x, 0, 1.08),
            0.073,
            0.045,
            SHIRT_DARK,
            f"upper_arm.{side}",
        )
        add_capsule(
            f"Forearm {side}",
            (elbow_x, 0, 1.08),
            (wrist_x, 0, 0.89),
            0.052,
            SKIN,
            f"forearm.{side}",
        )
        add_sphere(
            f"Palm {side}",
            (wrist_x, -0.018, 0.82),
            (0.066, 0.04, 0.078),
            SKIN,
            f"hand.{side}",
        )
        for finger_index, finger in enumerate(("index", "middle", "ring", "pinky")):
            finger_x = wrist_x + sign * ((finger_index - 1.5) * 0.026)
            bone = f"{finger}.01.{side}"
            add_capsule(
                f"{finger.title()} finger {side}",
                (finger_x, -0.04, 0.79),
                (finger_x, -0.05, 0.73),
                0.011,
                SKIN,
                bone,
            )
        add_capsule(
            f"Thumb {side}",
            (wrist_x + sign * 0.052, -0.01, 0.83),
            (wrist_x + sign * 0.09, -0.045, 0.77),
            0.016,
            SKIN,
            f"thumb.01.{side}",
        )

        hip_x = sign * 0.12
        knee_x = sign * 0.125
        add_capsule(
            f"Trouser thigh {side}",
            (hip_x, 0, 0.86),
            (knee_x, 0, 0.49),
            0.092,
            TROUSERS,
            f"thigh.{side}",
        )
        add_capsule(
            f"Trouser shin {side}",
            (knee_x, 0, 0.49),
            (knee_x, 0, 0.13),
            0.068,
            TROUSERS,
            f"shin.{side}",
        )
        add_box(
            f"Sneaker sole {side}",
            (knee_x, -0.095, 0.055),
            (0.15, 0.29, 0.045),
            SOLE,
            f"foot.{side}",
            0.018,
        )
        add_box(
            f"Sneaker upper {side}",
            (knee_x, -0.07, 0.105),
            (0.135, 0.25, 0.09),
            SHOE,
            f"foot.{side}",
            0.025,
        )
        add_torus(
            f"Wrist strap {side}",
            (wrist_x, 0, 0.9),
            0.055,
            0.009,
            METAL if side == "L" else BRACELET,
            f"forearm.{side}",
        )

    # The watch body sits on the left wrist, facing the front of the character.
    add_cylinder(
        "Watch body",
        (-0.32, -0.056, 0.9),
        0.038,
        0.018,
        METAL,
        "forearm.L",
        rotation=(math.pi / 2, 0, 0),
    )
    add_cylinder(
        "Watch glass",
        (-0.32, -0.068, 0.9),
        0.029,
        0.006,
        WATCH_FACE,
        "forearm.L",
        rotation=(math.pi / 2, 0, 0),
    )


def join_and_skin_mesh():
    bpy.ops.object.select_all(action="DESELECT")
    for part in PARTS:
        part.select_set(True)
    mesh = PARTS[0]
    bpy.context.view_layer.objects.active = mesh
    bpy.ops.object.join()
    mesh.name = "Jaswanth_CharacterMesh"
    mesh.data.name = "Jaswanth skinned character"
    mesh.parent = ARMATURE
    modifier = mesh.modifiers.new("Humanoid skin", "ARMATURE")
    modifier.object = ARMATURE
    modifier.use_deform_preserve_volume = True
    mesh.data.validate(verbose=True)


def add_clip(name, frames):
    animation_data = ARMATURE.animation_data_create()
    action = bpy.data.actions.new(name)
    animation_data.action = action
    for frame, poses in frames:
        bpy.context.scene.frame_set(frame)
        for pose_bone in ARMATURE.pose.bones:
            pose_bone.rotation_mode = "XYZ"
            pose_bone.rotation_euler = (0, 0, 0)
        for bone_name, rotation in poses.items():
            pose_bone = ARMATURE.pose.bones[bone_name]
            pose_bone.rotation_euler = rotation
            pose_bone.keyframe_insert(
                data_path="rotation_euler",
                frame=frame,
                group=bone_name,
            )
    action.use_fake_user = True
    track = animation_data.nla_tracks.new()
    track.name = name
    strip = track.strips.new(name, int(frames[0][0]), action)
    strip.action_frame_start = int(frames[0][0])
    strip.action_frame_end = int(frames[-1][0])
    strip.blend_type = "REPLACE"
    animation_data.action = None


def create_animations():
    idle = [
        (1, {}),
        (20, {"chest": (0.025, 0, 0), "head": (0, 0.025, 0)}),
        (40, {}),
    ]
    walk = [
        (1, {"thigh.L": (0.42, 0, 0), "thigh.R": (-0.42, 0, 0),
             "upper_arm.L": (-0.28, 0, 0), "upper_arm.R": (0.28, 0, 0)}),
        (10, {"thigh.L": (-0.42, 0, 0), "thigh.R": (0.42, 0, 0),
              "upper_arm.L": (0.28, 0, 0), "upper_arm.R": (-0.28, 0, 0)}),
        (20, {"thigh.L": (0.42, 0, 0), "thigh.R": (-0.42, 0, 0),
              "upper_arm.L": (-0.28, 0, 0), "upper_arm.R": (0.28, 0, 0)}),
    ]
    run = [
        (1, {"thigh.L": (0.72, 0, 0), "thigh.R": (-0.72, 0, 0),
             "shin.L": (-0.45, 0, 0), "shin.R": (0.45, 0, 0),
             "upper_arm.L": (-0.5, 0, 0), "upper_arm.R": (0.5, 0, 0)}),
        (8, {"thigh.L": (-0.72, 0, 0), "thigh.R": (0.72, 0, 0),
             "shin.L": (0.45, 0, 0), "shin.R": (-0.45, 0, 0),
             "upper_arm.L": (0.5, 0, 0), "upper_arm.R": (-0.5, 0, 0)}),
        (16, {"thigh.L": (0.72, 0, 0), "thigh.R": (-0.72, 0, 0),
              "shin.L": (-0.45, 0, 0), "shin.R": (0.45, 0, 0),
              "upper_arm.L": (-0.5, 0, 0), "upper_arm.R": (0.5, 0, 0)}),
    ]
    turn = [
        (1, {"root": (0, 0, -0.35)}),
        (8, {"root": (0, 0, 0.35)}),
        (16, {}),
    ]
    look = [
        (1, {}),
        (10, {"head": (0, 0.32, 0.05)}),
        (20, {"head": (0, -0.32, -0.05)}),
        (30, {}),
    ]
    interact = [
        (1, {}),
        (8, {"upper_arm.R": (-0.7, 0, -0.25), "forearm.R": (-0.35, 0, 0)}),
        (18, {"upper_arm.R": (-0.7, 0, -0.25), "forearm.R": (-0.35, 0, 0)}),
        (26, {}),
    ]
    wave = [
        (1, {"upper_arm.R": (-0.3, 0, -0.8), "forearm.R": (-0.35, 0, 0)}),
        (8, {"upper_arm.R": (-0.3, 0, -0.8), "forearm.R": (-0.35, 0.35, 0)}),
        (15, {"upper_arm.R": (-0.3, 0, -0.8), "forearm.R": (-0.35, -0.35, 0)}),
        (22, {}),
    ]
    for name, frames in (
        ("Idle", idle),
        ("Walk", walk),
        ("Run", run),
        ("Turn", turn),
        ("LookAround", look),
        ("Interact", interact),
        ("Wave", wave),
    ):
        add_clip(name, frames)

    for bone in ARMATURE.pose.bones:
        bone.rotation_euler = (0, 0, 0)
    bpy.context.scene.frame_set(1)


def save_and_export():
    animation_data = ARMATURE.animation_data
    animation_data.use_nla = False
    for pose_bone in ARMATURE.pose.bones:
        pose_bone.rotation_euler = (0, 0, 0)
    bpy.context.scene.frame_set(1)
    bpy.context.view_layer.update()

    bpy.ops.object.select_all(action="DESELECT")
    ARMATURE.select_set(True)
    bpy.context.view_layer.objects.active = ARMATURE
    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_PATH))

    animation_data.use_nla = True
    mesh = bpy.data.objects["Jaswanth_CharacterMesh"]
    bpy.ops.object.select_all(action="DESELECT")
    ARMATURE.select_set(True)
    mesh.select_set(True)
    bpy.context.view_layer.objects.active = ARMATURE

    operator = bpy.ops.export_scene.gltf
    available = {prop.identifier for prop in operator.get_rna_type().properties}
    settings = {
        "filepath": str(GLB_PATH),
        "export_format": "GLB",
        "use_selection": True,
        "export_apply": True,
        "export_animations": True,
        "export_nla_strips": True,
        "export_skins": True,
        "export_morph": False,
    }
    operator(**{key: value for key, value in settings.items() if key in available})


def verify_glb():
    with GLB_PATH.open("rb") as glb:
        header = glb.read(12)
        magic, version, _ = struct.unpack("<4sII", header)
        if magic != b"glTF" or version != 2:
            raise RuntimeError("Export is not a valid glTF 2.0 binary.")
        json_chunk = None
        while chunk_header := glb.read(8):
            chunk_length, chunk_type = struct.unpack("<I4s", chunk_header)
            chunk = glb.read(chunk_length)
            if chunk_type == b"JSON":
                json_chunk = json.loads(chunk.decode("utf-8").rstrip(" \t\r\n\0"))
                break

    if json_chunk is None:
        raise RuntimeError("The exported GLB has no JSON document.")
    clip_names = {clip.get("name") for clip in json_chunk.get("animations", [])}
    missing_clips = EXPECTED_CLIPS - clip_names
    if missing_clips:
        raise RuntimeError(f"GLB is missing animation clips: {sorted(missing_clips)}")
    skins = json_chunk.get("skins", [])
    if not skins or len(skins[0].get("joints", [])) < 20:
        raise RuntimeError("GLB is missing the expected humanoid skin and joints.")


create_photo_references()
build_body()
join_and_skin_mesh()
create_animations()

if len(ARMATURE.data.bones) < 20:
    raise RuntimeError("The generated character skeleton is incomplete.")
if {track.name for track in ARMATURE.animation_data.nla_tracks} != EXPECTED_CLIPS:
    raise RuntimeError("The Blender source is missing one or more named animation tracks.")

save_and_export()
verify_glb()
print(f"Saved Blender source: {BLEND_PATH}")
print(f"Exported and verified rigged GLB: {GLB_PATH}")
