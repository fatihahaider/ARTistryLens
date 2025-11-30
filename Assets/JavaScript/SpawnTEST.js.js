//@input Asset.ObjectPrefab spherePrefab
//@input SceneObject spawnPoint

// Get a reference to the global event system
var event = global.script.createEvent("PinchDownEvent");

// Function called when a pinch down gesture occurs anywhere in the scene
function onPinch(eventData) {
    // Optional: Filter by hand type if needed within this function
    // if (eventData.handType === "right") { 
        var newSphere = script.spherePrefab.instantiate(script.spawnPoint);
        print("Sphere spawned via pinch gesture!");
    // }
}

// Bind the general PinchDown event to the function
event.bind(onPinch);
