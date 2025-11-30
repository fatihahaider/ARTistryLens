// HandController.js

// Version: 1.0.0

// Event: On Awake

// Description: This script creates global values ​​to be used by other scripts based on hand movement.
//                                                                 
//  global values ​​for external use:                                 
//      - handSliderEnabled: true or false                          
//      - handSliderVerticalValue: 0.0 (bottom) to 1.0 (top)        
//      - handSliderHorizontalValue = 0.0 (left) to 1.0 (right)     
//                                                                     


// @input Component.ObjectTracking tracker
// @input float verticalMargin = 0.3
// @input float horizontalMargin = 0.3
// @input float timeToEnable = 0.2
// @input bool debug

let screenTransform;
let verticalValue;
let horizontalValue;
let timerEvent;
let timerControl = false;
let shouldEnable = false;
let enabled = false;

const openStartResponse = () => {
    if(shouldEnable) {
        enable();
    }    
}

const closeStartResponse = () => {
    if (enabled) {
        disable();
    } else {
        timerControl = true;
        timerEvent.reset(script.timeToEnable);       
    }
}

const openEndResponse = () => {

}

const closeEndResponse = () => {
    timerControl = false;
}

const onTimerEnd = () => {
    if (timerControl) {
       shouldEnable = true;
    }
}

const enable = () => {
    shouldEnable = false;
    enabled = true;
}

const disable = () => {
    enabled = false;
}

const anchorSpaceToScreenSpace = (point) => {
    return new vec2( 
        (point.x * 0.5) + 0.5,
        (-point.y * 0.5) + 0.5 // note that Y is flipped in screen space
    );
}

const normalizeToRange = (value, oldMin, oldMax, newMin, newMax) => (((value - oldMin) * (newMax - newMin)) / (oldMax - oldMin)) + newMin

const clamp = (val, min, max) => {
    return Math.max(min, Math.min(max, val));
}

const onUpdate = () => {
    if (script.tracker.isTracking()) {
        if (script.debug) {
            print('hand is tracking');
        }          
        if (enabled) {
            if (script.debug) {
                print('hand slider enabled');
            }            
            let anchors = screenTransform.anchors;
            let center = anchors.getCenter();
            let screenPos = anchorSpaceToScreenSpace(center);
            let cv = clamp((1.0 - screenPos.y), 0.0 + script.verticalMargin, 1.0 - script.verticalMargin);
            verticalValue = normalizeToRange(cv, 0.0 + script.verticalMargin, 1.0 - script.verticalMargin, 0.0, 1.0);
            let ch = clamp(screenPos.x, 0.0 + script.horizontalMargin, 1.0 - script.horizontalMargin);
            horizontalValue = normalizeToRange(ch, 0.0 + script.horizontalMargin, 1.0 - script.horizontalMargin, 0.0, 1.0);
        } else {
            if (script.debug) {
                print('hand slider disabled');
            }  
        }
    } else {
        shouldEnable = false;
        enabled = false;
        if (script.debug) {
            print('hand is not tracking');
        }        
    }
    
    //global values ​​for external use
    global.handSliderEnabled = enabled;
    global.handSliderVerticalValue = verticalValue;
    global.handSliderHorizontalValue = horizontalValue;
}

const init = () => {
    
    if (!script.tracker) {
        print("Error: Please set the tracker object to the script.");
        return;
    }    
     
    verticalValue = 0;
    horizontalValue = 0;
    screenTransform = script.tracker.getSceneObject().getFirstComponent("ScreenTransform");
    
    script.tracker.registerDescriptorStart("open", openStartResponse);
    script.tracker.registerDescriptorStart("close", closeStartResponse);
    script.tracker.registerDescriptorEnd("open", openEndResponse);
    script.tracker.registerDescriptorEnd("close", closeEndResponse);   
    
    timerEvent = script.createEvent("DelayedCallbackEvent");
    timerEvent.bind(onTimerEnd);
    
    script.createEvent("UpdateEvent").bind(onUpdate);
    
}

init();
