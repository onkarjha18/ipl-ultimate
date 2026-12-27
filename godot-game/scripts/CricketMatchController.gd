class_name CricketMatchController
extends Node3D

## Playable 1-over prototype controller that scales cleanly to 2 innings, 5 overs, and full T20.
## Controls:
##   S = Defensive Shot | Space = Ground Drive | W = Lofted Shot | C = Switch Camera

@export var overs_per_innings: int = 1
@export var ball_node: BallPhysics
@export var cameras: Array[Camera3D] = []
@export var score_label: Label
@export var commentary_label: Label

var active_camera_idx: int = 0
var home_team: String = "CSK"
var away_team: String = "MI"

var current_innings: int = 1
var runs: int = 0
var wickets: int = 0
var legal_balls: int = 0
var target: int = -1
var waiting_for_shot: bool = false
var shot_chosen: String = "drive"
var bowling_style: String = "fast"

func _ready() -> void:
	var loader := MatchConfigLoader.new()
	loader.default_overs = overs_per_innings
	add_child(loader)
	loader.config_loaded.connect(_on_bundle_loaded)
	loader.load_demo_bundle()

	if ball_node:
		ball_node.delivery_reached_crease.connect(_on_delivery_at_crease)
		ball_node.ball_settled.connect(_on_ball_settled)

	_update_hud("Press SPACE (Drive), W (Loft), or S (Defend) when prompted!")

func _on_bundle_loaded(bundle: Dictionary) -> void:
	overs_per_innings = int(bundle.get("oversPerInnings", overs_per_innings))
	var teams: Dictionary = bundle.get("teams", {})
	home_team = str(teams.get("home", {}).get("code", "CSK"))
	away_team = str(teams.get("away", {}).get("code", "MI"))
	_update_hud("Loaded " + home_team + " vs " + away_team + " (" + str(overs_per_innings) + " ov)")

func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("camera_switch") and cameras.size() > 0:
		active_camera_idx = (active_camera_idx + 1) % cameras.size()
		cameras[active_camera_idx].current = true
		return

	if event.is_action_pressed("shot_defend"):
		shot_chosen = "defend"
		_start_or_swing()
	elif event.is_action_pressed("shot_drive"):
		shot_chosen = "drive"
		_start_or_swing()
	elif event.is_action_pressed("shot_loft"):
		shot_chosen = "loft"
		_start_or_swing()

func _start_or_swing() -> void:
	if not ball_node:
		return
	if not ball_node.is_in_flight:
		_bowl_next_delivery()
	elif waiting_for_shot:
		_resolve_shot()

func _bowl_next_delivery() -> void:
	if legal_balls >= overs_per_innings * 6 or wickets >= 10:
		_finish_innings()
		return
	waiting_for_shot = true
	bowling_style = "fast" if legal_balls % 2 == 0 else "spin"
	var speed := 34.0 if bowling_style == "fast" else 23.0
	var swing := randf_range(-0.6, 0.6)
	var seam := randf_range(-1.2, 1.2)
	var pitch_target := Vector3(randf_range(-0.35, 0.35), 0.14, randf_range(3.5, 6.2))
	ball_node.launch_delivery(Vector3(0.4, 2.0, -10.0), pitch_target, speed, bowling_style, swing, seam)
	_update_hud("Delivery bowled (" + bowling_style.to_upper() + ")! Hit S / SPACE / W!")

func _on_delivery_at_crease(_pos: Vector3) -> void:
	if waiting_for_shot:
		waiting_for_shot = false
		wickets += 1
		legal_balls += 1
		_update_hud("BOWLED! Missed the delivery.")
		_check_innings_progress()

func _resolve_shot() -> void:
	waiting_for_shot = false
	var speed := 28.0
	var loft_y := 5.0
	if shot_chosen == "defend":
		speed = 8.0
		loft_y = 2.0
	elif shot_chosen == "loft":
		speed = 34.0
		loft_y = 16.5

	var dir_x := randf_range(-0.7, 0.7)
	ball_node.apply_bat_hit(Vector3(dir_x * speed, loft_y, -speed))
	_update_hud("Shot played: " + shot_chosen.to_upper() + "!")

func _on_ball_settled(dist: float, bounced: bool) -> void:
	legal_balls += 1
	var scored := 0
	var note := "Dot ball."
	if dist >= 68.0:
		scored = 4 if bounced else 6
		note = "FOUR! Boundary reached." if scored == 4 else "SIX! Over the ropes!"
	elif dist >= 35.0:
		scored = 2
		note = "Good placement — 2 runs."
	elif dist >= 14.0:
		scored = 1
		note = "Quick single taken."

	runs += scored
	_update_hud(note)
	_check_innings_progress()

func _check_innings_progress() -> void:
	if current_innings == 2 and target > 0 and runs >= target:
		_update_hud(away_team + " wins by " + str(10 - wickets) + " wickets!")
		return
	if legal_balls >= overs_per_innings * 6 or wickets >= 10:
		_finish_innings()

func _finish_innings() -> void:
	if current_innings == 1:
		target = runs + 1
		current_innings = 2
		runs = 0
		wickets = 0
		legal_balls = 0
		_update_hud("Innings break! " + away_team + " needs " + str(target) + " runs.")
	else:
		if runs >= target:
			_update_hud(away_team + " wins!")
		elif runs == target - 1:
			_update_hud("Match Tied!")
		else:
			_update_hud(home_team + " wins by " + str((target - 1) - runs) + " runs!")

func _update_hud(message: String) -> void:
	var batting := home_team if current_innings == 1 else away_team
	var overs_str := str(legal_balls / 6) + "." + str(legal_balls % 6)
	var target_str := "" if target < 0 else " | Target: " + str(target)
	if score_label:
		score_label.text = batting + "  " + str(runs) + "/" + str(wickets) + "  (" + overs_str + "/" + str(overs_per_innings) + " ov)" + target_str
	if commentary_label:
		commentary_label.text = message
