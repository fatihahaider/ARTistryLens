// @input Component.ScriptComponent sliderComp  // The TS Slider component

function onStart() {
    if (!script.sliderComp || !script.sliderComp.api) {
        print("❌ SliderComp missing or api undefined");
        return;
    }

    print("✅ SliderTest init, current value = " + script.sliderComp.api.getValue());

    script.sliderComp.api.onValueChanged.add(function(v) {
        print("🎚 Slider value changed → " + v);
    });
}

onStart();
