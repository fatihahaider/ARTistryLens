// SliderController.js

// Version: 1.0.0

// Event: On Awake

// Description: This script uses global values ​​from HandController.js to control the slider view.

// @input int direction {"widget":"combobox", "values":[{"label":"Vertical", "value":0}, {"label":"Horizontal", "value":1}]}
// @input SceneObject background
// @input SceneObject circle
// @input float animationTime = 1.0

let circleScreenTransform;
let bgScreenTransform;
let circleMat;
let bgMat;
let initialPosition;
let timerEvent;
let enabled;
let timerEnd;

const normalizeToRange = (value, oldMin, oldMax, newMin, newMax) => (((value - oldMin) * (newMax - newMin)) / (oldMax - oldMin)) + newMin

const setVertPosition = () => {
    let v = normalizeToRange(handSliderVerticalValue, 0, 1, 0, 10);
    let oldPos = circleScreenTransform.position;
    let newPos = initialPosition.add(new vec3(v, 0.5, 0.0));
    let smoothedPosition = vec3.lerp(oldPos, newPos, 0.1);
    circleScreenTransform.position = smoothedPosition;
}

const setHoriPosition = () => {
    let v = normalizeToRange(handSliderHorizontalValue, 0, 1, 0, 10);
    let oldPos = circleScreenTransform.position;
    let newPos = initialPosition.add(new vec3(v, 0.5, 0.0));
    let smoothedPosition = vec3.lerp(oldPos, newPos, 0.1);
    circleScreenTransform.position = smoothedPosition;
}

const showSlider = () => {
    //circleScreenTransform.scale = new vec3(1.0, 1.0, 1.0);
    //bgScreenTransform.scale = new vec3(1.0, 1.0, 1.0);
    if(!enabled){
        timerEvent.reset(script.animationTime);
        timerEnd = false;
        enabled = true;
    }
}

const hideSlider = () => {
    if(enabled){
        timerEvent.reset(script.animationTime);
        timerEnd = false;
        enabled = false;
    }
}

const animateAlpha = () => {
    let val;
    let n = normalizeToRange(timerEvent.getTimeLeft(), 0, 1, 0.2, 0.85);
    if(enabled){
        val = 1 - n;
    } else {
        val = n;
    }
    
    updateAlpha(bgMat, val);
    updateAlpha(circleMat, val);
}

const updateAlpha = (visualComponent, value) => { 
    var currColor = visualComponent.getMaterial(0).getPass(0).baseColor;
    if (currColor && currColor.a != undefined) {
        currColor.a = value;
        visualComponent.getMaterial(0).getPass(0).baseColor = currColor;
    }
}

const onTimerEnd = () => {
    timerEnd = true;
}

const onUpdate = () => {
    if(handSliderEnabled) {
        showSlider();
        if(script.direction == 0){
            setVertPosition();
        } else {
            setHoriPosition();
        }   
    } else {
        hideSlider();
    }
    if(!timerEnd) {
       animateAlpha(); 
    }
    
}

const init = () => {
    if (!script.circle) {
        print("Error: Please set the circle image to the script.");
        return;
    }     
    if (!script.background) {
        print("Error: Please set the background image to the script.");
        return;
    }        
    circleScreenTransform = script.circle.getComponent('Component.ScreenTransform');
    bgScreenTransform = script.background.getComponent('Component.ScreenTransform');
    circleMat = script.circle.getComponent('Component.MaterialMeshVisual');
    bgMat = script.background.getComponent('Component.MaterialMeshVisual');
    initialPosition = circleScreenTransform.position;
    enabled = false;
    timerEnd = true;
    
    timerEvent = script.createEvent("DelayedCallbackEvent");
    timerEvent.bind(onTimerEnd);
    script.createEvent("UpdateEvent").bind(onUpdate);
}

init();