// ShowForFiveSeconds.js

//@input SceneObject screenImage   // assign your screen image object in Inspector
//@input float showDuration = 5.0  // seconds

script.createEvent("OnStartEvent").bind(function() {
    if (!script.screenImage) {
        return;
    }

    // Enable the image
    script.screenImage.enabled = true;
    print("📺 Screen image enabled");

    // Schedule disabling after showDuration seconds
    var evt = script.createEvent("DelayedCallbackEvent");
    evt.bind(function() {
        script.screenImage.enabled = false;
        print("📺 Screen image disabled after " + script.showDuration + "s");
    });
    evt.reset(script.showDuration);
});
