class_name BallPhysics
extends CharacterBody3D

## Handles realistic delivery motion: fast vs spin, swing, seam, bounce & shot trajectories.

const GRAVITY := 9.81
const PITCH_Y := 0.14

@export var ball_style: String = "fast" # "fast" | "spin"
@export var swing_amount: float = 0.0   # -1.0 (outswing) to +1.0 (inswing)
@export var seam_deviation: float = 0.0

var is_in_flight: bool = false
var has_bounced: bool = false
var was_hit_by_bat: bool = false

signal delivery_reached_crease(ball_position: Vector3)
signal ball_settled(final_distance: float, bounced_before_boundary: bool)

func launch_delivery(origin: Vector3, target_pitch: Vector3, speed_mps: float, style: String, swing: float, seam: float) -> void:
	global_position = origin
	ball_style = style
	swing_amount = swing
	seam_deviation = seam
	has_bounced = false
	was_hit_by_bat = false
	is_in_flight = true

	var dx := target_pitch.x - origin.x
	var dz := target_pitch.z - origin.z
	var dist := maxf(1.0, sqrt(dx * dx + dz * dz))
	var time_to_pitch := dist / maxf(12.0, speed_mps)
	var vy := (target_pitch.y - origin.y + 0.5 * GRAVITY * time_to_pitch * time_to_pitch) / time_to_pitch

	velocity = Vector3(dx / time_to_pitch, vy, dz / time_to_pitch)

func apply_bat_hit(shot_velocity: Vector3) -> void:
	was_hit_by_bat = true
	has_bounced = false
	velocity = shot_velocity

func _physics_process(delta: float) -> void:
	if not is_in_flight:
		return

	velocity.y -= GRAVITY * delta

	if not was_hit_by_bat:
		velocity.x += swing_amount * (1.8 if ball_style == "fast" else 0.9) * delta

	global_position += velocity * delta

	# Pitch bounce
	if global_position.y <= PITCH_Y and velocity.y < 0.0:
		global_position.y = PITCH_Y
		has_bounced = true
		var restitution := 0.62 if ball_style == "fast" else 0.52
		velocity.y = absf(velocity.y) * restitution
		if not was_hit_by_bat:
			var turn := seam_deviation if ball_style == "fast" else seam_deviation * 2.2
			velocity.x += turn
		else:
			velocity.x *= 0.88
			velocity.z *= 0.88

	# Reached batter crease (z >= 9.0)
	if not was_hit_by_bat and global_position.z >= 9.0:
		delivery_reached_crease.emit(global_position)

	# Outfield settle or boundary (radius ~68m)
	var horiz_dist := Vector2(global_position.x, global_position.z).length()
	if was_hit_by_bat and (horiz_dist >= 68.0 or (has_bounced and velocity.length() < 1.8)):
		is_in_flight = false
		ball_settled.emit(horiz_dist, has_bounced)
