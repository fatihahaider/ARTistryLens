// Minimal pinch-to-grab for Lens Studio 5.12+
// SceneObject inputs; script finds the HandTracking3D component safely.

//@input SceneObject handLeftObject
//@input SceneObject handRightObject
//@input SceneObject[] grabObjects
//@input bool autoCollectFromParent = true
//@input float grabDistance = 10.0

var leftHand = null, rightHand = null;
var targets = [];
var grabbed = null, activeHand = null;

// ---- helpers ----
function toSceneObject(x) {
    if (!x) return null;
    // If it's a Component, get its SceneObject; if it's already a SceneObject, return it
    return (typeof x.getSceneObject === "function") ? x.getSceneObject() : x;
}
function childrenOf(so) {
    if (!so) return [];
    if (typeof so.getChildren === "function") return so.getChildren();
    var out = [], n = typeof so.getChildCount === "function" ? so.getChildCount() : 0;
    for (var i = 0; i < n; i++) out.push(so.getChild(i));
    return out;
}
function tryGetHandComp(so) {
    try {
        var c = so.getComponent("Component.HandTracking3D");
        if (c) return c;
    } catch (e) {}
    try {
        var c2 = so.getComponent("Component.HandTracking"); // legacy
        if (c2) return c2;
    } catch (e) {}
    return null;
}
function findHandTracker(anyObj) {
    var root = toSceneObject(anyObj);
    if (!root) return null;

    // Check self
    var comp = tryGetHandComp(root);
    if (comp) return comp;

    // DFS children
    var stack = childrenOf(root);
    while (stack.length > 0) {
        var node = stack.pop();
        comp = tryGetHandComp(node);
        if (comp && typeof comp.isPinching === "function" && typeof comp.getJointTransform === "function") {
            return comp;
        }
        var kids = childrenOf(node);
        for (var i = 0; i < kids.length; i++) stack.push(kids[i]);
    }
    return null;
}
function hasMesh(so) {
    try { return !!so.getComponent("Component.MeshVisual"); } catch (e) { return false; }
}
function palmPos(handComp) {
    var jt = handComp.getJointTransform && handComp.getJointTransform("palmCenter");
    return (jt && jt.getWorldPosition) ? jt.getWorldPosition()
           : handComp.getSceneObject().getTransform().getWorldPosition();
}

// ---- start ----
script.createEvent("OnStartEvent").bind(function () {
    leftHand  = findHandTracker(script.handLeftObject);
    rightHand = findHandTracker(script.handRightObject);

    if (!leftHand)  print("⚠️ Left object doesn’t contain a Hand Tracking 3D component.");
    if (!rightHand) print("⚠️ Right object doesn’t contain a Hand Tracking 3D component.");

    // Collect targets
    if (script.grabObjects && script.grabObjects.length > 0) {
        targets = script.grabObjects.slice(0);
    } else if (script.autoCollectFromParent) {
        var container = script.getSceneObject(); // attach this to World Object Controller
        var kids = childrenOf(container);
        for (var i = 0; i < kids.length; i++) if (hasMesh(kids[i])) targets.push(kids[i]);
        if (targets.length === 0) print("⚠️ No MeshVisual children found to grab under this object.");
    } else {
        print("⚠️ No grabObjects assigned.");
    }
});

// ---- main ----
script.createEvent("UpdateEvent").bind(function () {
    if (!leftHand || !rightHand || targets.length === 0) return;

    // If holding → follow palm until pinch ends
    if (grabbed && activeHand) {
        grabbed.getTransform().setWorldPosition(palmPos(activeHand));
        if (!activeHand.isPinching() || !activeHand.isHandDetected()) {
            grabbed = null; activeHand = null;
        }
        return;
    }

    // Else check for new grab with either hand
    var hands = [leftHand, rightHand];
    for (var h = 0; h < hands.length; h++) {
        var hand = hands[h];
        if (!hand.isHandDetected()) continue;

        var p = palmPos(hand);
        for (var i = 0; i < targets.length; i++) {
            var so = targets[i];
            var d = p.distance(so.getTransform().getWorldPosition());
            if (d < script.grabDistance && hand.isPinching()) {
                grabbed = so;
                activeHand = hand;
                return;
            }
        }
    }
});
