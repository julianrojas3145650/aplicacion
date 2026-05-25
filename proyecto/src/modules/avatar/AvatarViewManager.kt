package com.anonymous.proyecto.avatar

import android.graphics.Color
import android.widget.FrameLayout
import android.widget.TextView
import android.view.Gravity
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.annotations.ReactProp
import android.graphics.drawable.GradientDrawable

class AvatarViewManager : SimpleViewManager<FrameLayout>() {

    override fun getName() = "AvatarView"

    override fun createViewInstance(reactContext: ThemedReactContext): FrameLayout {
        val layout = FrameLayout(reactContext)
        val textView = TextView(reactContext).apply {
            textSize = 16f
            setTextColor(Color.WHITE)
            gravity = Gravity.CENTER
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        }
        layout.addView(textView)
        return layout
    }

    @ReactProp(name = "name")
    fun setName(view: FrameLayout, name: String?) {
        val textView = view.getChildAt(0) as TextView
        val safeName = name ?: ""
        
        val parts = safeName.trim().split("\\s+".toRegex())
        val initials = if (parts.size >= 2) {
            "${parts[0].firstOrNull()?.uppercaseChar() ?: ""}${parts[1].firstOrNull()?.uppercaseChar() ?: ""}"
        } else if (parts.isNotEmpty()) {
            parts[0].take(2).uppercase()
        } else {
            "??"
        }
        textView.text = initials

        val hash = safeName.hashCode()
        val hue = (hash % 360).let { if (it < 0) it + 360 else it }
        val color = Color.HSVToColor(floatArrayOf(hue.toFloat(), 0.6f, 0.9f))
        
        val background = GradientDrawable().apply {
            shape = GradientDrawable.OVAL
            setColor(color)
        }
        view.background = background
    }
}
