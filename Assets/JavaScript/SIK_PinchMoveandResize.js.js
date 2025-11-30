//
// SIK_PinchMoveandResize.js
// MOVE / SCALE / ROTATE for Spectacles
//

// ---------- LOAD SIK ----------
function loadSIK() {
    var sik = null;
    try { 
        var m = require('SpectaclesInteractionKit.lspkg/SIK'); 
        sik = m.default || m.SIK || m; 
    } catch (e) {}

    if (!sik) {
        try { 
            var m2 = require('SpectaclesInteractionKit/SIK'); 
            sik = m2.default || m2.SIK || m2; 
        } catch (e2) {}
    }

    if (!sik) {
        print("❌ SIK not found. Import the package and add its prefab to the scene.");
    }
    return sik;
}
var SIK = loadSIK();


// ---------- INPUTS ----------
 //@input float grabRadiusCm = 10.0
 //@input float followSmoothing = 0.20 {"widget":"slider","min":0,"max":1,"step":0.01}
 //@input bool keepOffset = true
 //@input float minScale = 5.0
 //@input float maxScale = 80.0
 //@input bool allowRotate = true


// ---------- INTERNAL STATE ----------
global.__sikGrabbedObject = global.__sikGrabbedObject || null;

var me = script.getSceneObject();
var tr = me.getTransform();

var leftHand = null;
var rightHand = null;

var grabbing = false;
var activeHand = null;

var grabOffset = new vec3(0,0,0);

var twoHandMode = false;
var startTwoHandDist = 0.0;
var startScaleVec = null;
var startTwoHandDir = null;


// ---------- HELPERS ----------
function lerp(a,b,t){ return new vec3(a.x+(b.x-a.x)*t, a.y+(b.y-a.y)*t, a.z+(b.z-a.z)*t); }
function clamp(x,a,b){ return Math.max(a, Math.min(b, x)); }
function dist(a,b){ return a.distance(b); }
function vec(a,b){ return new vec3(b.x-a.x, b.y-a.y, b.z-a.z); }

function pinchPos(hand){
    if (!hand || !hand.isTracked()) return null;

    var it = hand.indexTip && hand.indexTip.position;
    var tt = hand.thumbTip && hand.thumbTip.position;
    if (!it || !tt) return null;

    return new vec3((it.x+tt.x)*0.5, (it.y+tt.y)*0.5, (it.z+tt.z)*0.5);
}

function anyOtherGrabbed(){ 
    return global.__sikGrabbedObject && global.__sikGrabbedObject !== me; 
}


// ---------- BEGIN / END GRAB ----------
function beginGrab(which){
    if (anyOtherGrabbed()) return false;

    var hand = (which === "left") ? leftHand : rightHand;
    var p = pinchPos(hand);
    if (!p) return false;

    var d = tr.getWorldPosition().distance(p);
    if (d > script.grabRadiusCm) return false;

    grabbing = true;
    activeHand = which;
    global.__sikGrabbedObject = me;

    grabOffset = script.keepOffset 
        ? tr.getWorldPosition().sub(p) 
        : new vec3(0,0,0);

    return true;
}

function endGrab(){
    if (!grabbing) return;
    grabbing = false;
    activeHand = null;
    twoHandMode = false;

    if (global.__sikGrabbedObject === me)
        global.__sikGrabbedObject = null;
}


// ---------- SETUP ----------
script.createEvent("OnStartEvent").bind(function(){

    if (!SIK || !SIK.HandInputData) return;

    leftHand  = SIK.HandInputData.getHand('left');
    rightHand = SIK.HandInputData.getHand('right');

    function onPinchDown(which){
        if (anyOtherGrabbed()) return;

        if (!grabbing) {
            if (!beginGrab(which)) return;
        }

        var lp = pinchPos(leftHand);
        var rp = pinchPos(rightHand);

        if (grabbing && lp && rp){
            twoHandMode = true;
            startTwoHandDist = dist(lp, rp);
            startScaleVec = tr.getWorldScale();
            startTwoHandDir = vec(lp, rp);
        }
    }

    function onPinchUp(which){
        twoHandMode = false;
        if (activeHand === which) endGrab();
    }

    // register
    leftHand  && leftHand.onPinchDown  && leftHand.onPinchDown.add(function(){ onPinchDown("left");  });
    rightHand && rightHand.onPinchDown && rightHand.onPinchDown.add(function(){ onPinchDown("right"); });

    leftHand  && leftHand.onPinchUp    && leftHand.onPinchUp.add(function(){    onPinchUp("left");   });
    rightHand && rightHand.onPinchUp   && rightHand.onPinchUp.add(function(){   onPinchUp("right");  });

    // tracking loss safety
    leftHand  && leftHand.onTrackingLost  && leftHand.onTrackingLost.add(endGrab);
    rightHand && rightHand.onTrackingLost && rightHand.onTrackingLost.add(endGrab);
});


// ---------- UPDATE LOOP ----------
script.createEvent("UpdateEvent").bind(function(){

    if (!grabbing) return;
    if (!leftHand || !rightHand) return;

    if (anyOtherGrabbed()) { endGrab(); return; }

    var lp = pinchPos(leftHand);
    var rp = pinchPos(rightHand);

    // --------------- TWO HAND MODE (SCALE + ROTATE + MOVE) ---------------
    if (twoHandMode && lp && rp){

        // SCALE
        var currentDist = dist(lp, rp);
        if (startTwoHandDist > 0 && startScaleVec){
            var ratio = currentDist / startTwoHandDist;
            var base = (startScaleVec.x + startScaleVec.y + startScaleVec.z) / 3.0;
            var newS = clamp(base * ratio, script.minScale, script.maxScale);
            tr.setWorldScale(new vec3(newS,newS,newS));
        }

        // FOLLOW MIDPOINT
        var mid = new vec3((lp.x+rp.x)/2, (lp.y+rp.y)/2, (lp.z+rp.z)/2);
        var cur = tr.getWorldPosition();
        tr.setWorldPosition( lerp(cur, mid, script.followSmoothing) );

        // ROTATION (YAW around Y axis)
        if (script.allowRotate){
            var v0 = startTwoHandDir;   // previous vector
            var v1 = vec(lp, rp);       // current vector

            // angle on X-Z plane
            var a0 = Math.atan2(v0.x, v0.z);
            var a1 = Math.atan2(v1.x, v1.z);

            var dyaw = a1 - a0;

            var e = tr.getWorldRotation().toEulerAngles();
            e.y += dyaw;

            tr.setWorldRotation(quat.fromEulerVec(e));

            startTwoHandDir = v1;
        }

        return;
    }


    // --------------- ONE HAND MODE (MOVE ONLY) ---------------
    var hand = (activeHand === "left") ? leftHand : rightHand;
    var p = pinchPos(hand);

    if (!p){
        endGrab();
        return;
    }

    var target = p.add(grabOffset);
    var curr = tr.getWorldPosition();
    tr.setWorldPosition( lerp(curr, target, script.followSmoothing) );
});
