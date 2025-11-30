//@input Component.Physics.ColliderComponent trashCanCollider

function onOverlapEnter(event) {
    // This line gets the specific object that just entered the trigger zone
    var otherObject = event.getOverlapObject();
    
    // This line deletes that specific object from the scene
    otherObject.destroy();
}

// Bind the function to the overlap event listener
script.trashCanCollider.addOverlapEnterListener(onOverlapEnter);
