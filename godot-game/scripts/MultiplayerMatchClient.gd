class_name MultiplayerMatchClient
extends Node

## Server-authoritative WebSocket bridge between Godot 4 and Node.js backend.
## Clients send intentions (batting/bowling inputs); server decides official score.

@export var ws_url: String = "ws://localhost:4000"

var _socket := WebSocketPeer.new()
var _connected: bool = false

signal connected_to_server()
signal disconnected_from_server()
signal match_state_received(state: Dictionary)

func connect_match(token: String) -> Error:
	var url := ws_url + "/?token=" + token.uri_encode()
	return _socket.connect_to_url(url)

func send_input(match_id: String, sequence: int, action: Dictionary) -> void:
	if not _connected:
		return
	var payload := JSON.stringify({
		"type": "match:input",
		"matchId": match_id,
		"sequence": sequence,
		"action": action
	})
	_socket.send_text(payload)

func _process(_delta: float) -> void:
	_socket.poll()
	var state := _socket.get_ready_state()
	if state == WebSocketPeer.STATE_OPEN:
		if not _connected:
			_connected = true
			connected_to_server.emit()
		while _socket.get_available_packet_count() > 0:
			var raw := _socket.get_packet().get_string_from_utf8()
			var parsed: Variant = JSON.parse_string(raw)
			if typeof(parsed) == TYPE_DICTIONARY:
				match_state_received.emit(parsed as Dictionary)
	elif state == WebSocketPeer.STATE_CLOSED and _connected:
		_connected = false
		disconnected_from_server.emit()
