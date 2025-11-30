// RotateOnPinch.js
//@input vec3 rotationAxis = { "x":0, "y":1, "z":0 }
//@input float rotationSpeed = 2.0

// Load Spectacles Interaction Kit
function loadSIK() {
    var s = null;
    try { s = require('SpectaclesInteractionKit.lspkg/SIK'); } catch (e) {}
    try { if (!s) s = require('SpectaclesInteractionKit/SIK'); } catch (e2) {}
    return s ? (s.default || s.SIK || s) : null;
}

var SIK = loadSIK();
if (!SIK) {
    print("❌ No SIK found");
    return;
}

// Object must have an Interactable component
var interactable = script.getSceneObject().getComponent("Interactable");
if (!interactable) {
    print("❌ This object needs an Interactable component");
    return;
}

var handData = SIK.HandInputData;

var rotating = false;
var activeHand = null;
var lastAngle = 0;

// Compute pinch angle between index & thumb
function getFingerAngle(hand) {
    if (!hand || !hand.isTracked()) return null;

    var it = hand.indexTip.position;
    var tt = hand.thumbTip.position;

    return Math.atan2(it.y - tt.y, it.x - tt.x);
}

// Start rotating when object is pinched
interactable.onPinchStart.add(function(ev) {
    activeHand = ev.pinchingHandType; // "left" or "right"
    var hand = handData.getHand(activeHand);
    var angle = getFingerAngle(hand);

    if (angle !== null) {
        lastAngle = angle;
        rotating = true;
    }
});

// Stop rotating when pinch ends
interactable.onPinchEnd.add(function() {
    rotating = false;
    activeHand = null;
});

// Apply rotation on each frame
script.createEvent("UpdateEvent").bind(function() {
    if (!rotating || !activeHand) return;

    var hand = handData.getHand(activeHand);
    var angle = getFingerAngle(hand);

    if (angle === null) return;

    var delta = angle - lastAngle;

    // Apply rotation
    var tr = script.getSceneObject().getTransform();
    var q = quat.angleAxis(delta * script.rotationSpeed, script.rotationAxis);

    tr.setWorldRotation(q.multiply(tr.getWorldRotation()));

    lastAngle = angle;
});
