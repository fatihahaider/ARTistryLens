//@input SceneObject targetPanel
//@input Component.ScriptComponent sliderX
//@input Component.ScriptComponent sliderY
//@input Component.ScriptComponent sliderZ

script.createEvent("UpdateEvent").bind(function () {

    var obj = global.__sikGrabbedObject; // currently held
    if (!obj) return;

    // read slider values (0–1)
    var sx = script.sliderX.api.getValue();
    var sy = script.sliderY.api.getValue();
    var sz = script.sliderZ.api.getValue();

    // remap slider 0–1 → useful scale range (0–50 cm)
    sx = sx * 50 + 1;
    sy = sy * 50 + 1;
    sz = sz * 50 + 1;

    obj.getTransform().setLocalScale(new vec3(sx, sy, sz));
});
