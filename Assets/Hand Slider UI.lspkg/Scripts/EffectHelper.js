// EffectHelper.js

// Version: 1.0.0

// Event: On Awake

// Description: This script uses global values ​​from HandController.js to control a post effect alpha.

// @input int direction {"widget":"combobox", "values":[{"label":"Vertical", "value":0}, {"label":"Horizontal", "value":1}]}

let postEffectComponent;

const updateValues = () => {
    let currColor = postEffectComponent.mainPass.baseColor;
    if (currColor && currColor.a != undefined) {
        if(script.direction == 0){
            currColor.a = handSliderVerticalValue;
        } else {
            currColor.a = handSliderHorizontalValue;
        }
        postEffectComponent.mainPass.baseColor = currColor;
    }
}
const onUpdate = () => {
    if(handSliderEnabled) {
        updateValues();  
    }   
}

const init = () => {       
    postEffectComponent = script.getSceneObject().getComponent('Component.PostEffectVisual');
    script.createEvent("UpdateEvent").bind(onUpdate);
}

init();