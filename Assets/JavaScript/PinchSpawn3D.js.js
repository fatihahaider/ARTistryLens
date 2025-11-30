//@input Asset.ObjectPrefab spherePrefab // Drag your SpherePrefab resource here

// This function runs when the SIK Button is activated (pinched/tapped)
function handlePinchDuplication() {
    // Check if the prefab asset is actually linked
    if (!script.spherePrefab) {
        print("ERROR: Sphere Prefab input is not set!");
        return;
    }

    // 1. Instantiate the prefab (duplicate the object)
    var newInstance = script.spherePrefab.instantiate(null); 

    // 2. Set a unique position (to avoid spawning inside the original)
    // We'll use a random position to make the new one clearly visible
    var xPos = Math.random() * 50 - 25; // Random X between -25 and 25
    var zPos = Math.random() * 50 - 25; // Random Z between -25 and 25
    
    // Use the safe new global.vec3 constructor
    newInstance.getTransform().setLocalPosition(new global.vec3(xPos, 0, zPos));
    
    // 3. Optional: Give it a unique name
    newInstance.name = "Duplicated Sphere " + Date.now().toString().slice(-4); 
    
    print("SUCCESS: Object duplicated via pinch.");
}

// *** Event Binding: Use the ButtonComponent's direct callback ***
// This is the most reliable way to link SIK buttons.
var button = script.getSceneObject().getComponent("Component.ButtonComponent");

if (button) {
    button.onTap.add(handlePinchDuplication);
} else {
    print("FATAL ERROR: ButtonComponent not found on this object. Cannot bind duplication logic.");
}