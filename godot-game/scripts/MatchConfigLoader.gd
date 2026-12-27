class_name MatchConfigLoader
extends Node

## Loads a match configuration JSON bundle from the IPL Ultimate backend.
## Falls back cleanly to a standalone 1-over prototype setup when offline.

@export var backend_url: String = "http://localhost:4000"
@export var default_overs: int = 1

signal config_loaded(bundle: Dictionary)

func load_demo_bundle() -> void:
	var http := HTTPRequest.new()
	add_child(http)
	http.request_completed.connect(func(result: int, code: int, _headers: PackedStringArray, body: PackedByteArray) -> void:
		http.queue_free()
		if result == HTTPRequest.RESULT_SUCCESS and code == 200:
			var parsed: Variant = JSON.parse_string(body.get_string_from_utf8())
			if typeof(parsed) == TYPE_DICTIONARY:
				config_loaded.emit(parsed as Dictionary)
				return
		config_loaded.emit(get_offline_prototype_bundle())
	)
	var err := http.request(backend_url + "/api/matches/demo/godot-bundle?overs=" + str(default_overs))
	if err != OK:
		http.queue_free()
		config_loaded.emit(get_offline_prototype_bundle())

func get_offline_prototype_bundle() -> Dictionary:
	return {
		"matchId": "offline-prototype-1over",
		"mode": "manual_3d",
		"oversPerInnings": default_overs,
		"source": "offline_prototype",
		"venue": {
			"name": "Original Floodlit Stadium",
			"pitchType": "balanced"
		},
		"teams": {
			"home": {
				"code": "CSK",
				"name": "Chennai Super Kings",
				"primaryColor": "#F9CD05",
				"secondaryColor": "#004B8D"
			},
			"away": {
				"code": "MI",
				"name": "Mumbai Indians",
				"primaryColor": "#004BA0",
				"secondaryColor": "#D1AB3E"
			}
		}
	}
