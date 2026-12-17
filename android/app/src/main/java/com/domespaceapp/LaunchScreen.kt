package com.domespaceapp

import android.content.Context
import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.ColorFilter
import android.graphics.Paint
import android.graphics.PixelFormat
import android.graphics.PorterDuff
import android.graphics.PorterDuffColorFilter
import android.graphics.RectF
import android.graphics.Typeface
import android.graphics.drawable.Drawable
import android.os.Build
import android.util.TypedValue
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.uimanager.ViewManager

/**
 * Native copy of the JS splash screen (cup logo + "Caffely" on the app background), drawn as the
 * window background. It shows from the moment the app starts — and while the JS reloads — so there
 * is no blank screen before SplashScreen.tsx appears on top of it in exactly the same place.
 * Colours = the last theme the app used (saved by [LaunchThemeModule]).
 */
class LaunchDrawable(context: Context, private val bg: Int, logoColor: Int, textColor: Int) : Drawable() {
  private val density = context.resources.displayMetrics.density
  private val logo: Bitmap? = BitmapFactory.decodeResource(context.resources, R.drawable.launch_logo)
  private val logoPaint =
      Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG).apply {
        colorFilter = PorterDuffColorFilter(logoColor, PorterDuff.Mode.SRC_IN)
      }
  private val textPaint =
      Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = textColor
        textAlign = Paint.Align.CENTER
        textSize = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, 34f, context.resources.displayMetrics)
        letterSpacing = 0.3f / 34f
        typeface =
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) Typeface.create(Typeface.DEFAULT, 800, false)
            else Typeface.DEFAULT_BOLD
      }

  override fun draw(canvas: Canvas) {
    canvas.drawColor(bg)
    val b = bounds
    // Same layout as SplashScreen.tsx: 124dp logo, 18dp gap, 34sp title — centred together.
    val logoH = 124f * density
    val logoW = logo?.let { logoH * it.width / it.height } ?: 0f
    val fm = textPaint.fontMetrics
    val textH = fm.descent - fm.ascent
    val gap = 18f * density
    val top = b.exactCenterY() - (logoH + gap + textH) / 2f
    logo?.let { canvas.drawBitmap(it, null, RectF(b.exactCenterX() - logoW / 2f, top, b.exactCenterX() + logoW / 2f, top + logoH), logoPaint) }
    canvas.drawText("Caffely", b.exactCenterX(), top + logoH + gap - fm.ascent, textPaint)
  }

  override fun setAlpha(alpha: Int) {}

  override fun setColorFilter(colorFilter: ColorFilter?) {}

  @Deprecated("Deprecated in Java")
  override fun getOpacity(): Int = PixelFormat.OPAQUE

  companion object {
    private const val PREFS = "caffely_launch"

    /** Launch screen in the last saved theme colours (or the defaults on first start). */
    fun create(context: Context): LaunchDrawable {
      val night =
          context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK ==
              Configuration.UI_MODE_NIGHT_YES
      val p = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
      val bg = p.getInt("background", if (night) Color.parseColor("#181A20") else Color.WHITE)
      val logo = p.getInt("primary", Color.parseColor("#00B265"))
      val text = p.getInt("text", if (night) Color.WHITE else Color.parseColor("#1A1C22"))
      return LaunchDrawable(context, bg, logo, text)
    }

    fun save(context: Context, background: Int, primary: Int, text: Int) {
      context
          .getSharedPreferences(PREFS, Context.MODE_PRIVATE)
          .edit()
          .putInt("background", background)
          .putInt("primary", primary)
          .putInt("text", text)
          .apply()
    }
  }
}

/** JS → native: remember the splash colours for the next start (ThemeContext calls it). */
class LaunchThemeModule(private val context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
  override fun getName() = "LaunchTheme"

  @ReactMethod
  fun save(background: String, primary: String, text: String) {
    try {
      LaunchDrawable.save(context, Color.parseColor(background), Color.parseColor(primary), Color.parseColor(text))
    } catch (_: IllegalArgumentException) {
      // bad colour string — keep the previous splash colours
    }
  }
}

class LaunchThemePackage : ReactPackage {
  override fun createNativeModules(context: ReactApplicationContext): List<NativeModule> =
      listOf(LaunchThemeModule(context))

  override fun createViewManagers(context: ReactApplicationContext): List<ViewManager<*, *>> =
      emptyList()
}
