class_name TouchControls
extends CanvasLayer

## On-screen touch controls for Android phones & tablets.
## Automatically connects to the CricketMatchController action methods.

@export var controller: CricketMatchController

func _ready() -> void:
	var row := HBoxContainer.new()
	row.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
	row.offset_top = -96
	row.offset_bottom = -20
	row.offset_left = 20
	row.offset_right = -20
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	row.add_theme_constant_override("separation", 14)
	add_child(row)

	_add_button(row, "DEFEND", "shot_defend")
	_add_button(row, "DRIVE", "shot_drive")
	_add_button(row, "LOFT", "shot_loft")
	_add_button(row, "CAM", "camera_switch")

func _add_button(parent: Node, label_text: String, action_name: String) -> void:
	var btn := Button.new()
	btn.text = label_text
	btn.custom_minimum_size = Vector2(120, 62)
	btn.pressed.connect(func() -> void:
		var ev := InputEventAction.new()
		ev.action = action_name
		ev.pressed = true
		Input.parse_input_event(ev)
	)
	parent.add_child(btn)
