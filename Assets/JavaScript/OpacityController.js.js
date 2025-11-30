// OpacityCallback.js

// @input SceneObject targetObject

script.onValueUpdated = function(value) {
    // value is 0 → 1
    var rmv = script.targetObject.getFirstComponent("Component.RenderMeshVisual");
    if (rmv) {
        var oldColor = rmv.mainPass.baseColor;
        rmv.mainPass.baseColor = new vec4(oldColor.r, oldColor.g, oldColor.b, value);
    }
};
