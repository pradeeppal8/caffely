package com.domespaceapp

import android.accounts.AccountManager
import android.app.Activity
import android.content.Intent
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.BaseActivityEventListener
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.uimanager.ViewManager

/**
 * "Continue with Google": opens Android's own "Choose an account" dialog listing the Google
 * accounts on the phone and returns the email the user picks. Needs no permission and no
 * Google Cloud setup (it does not get a Google token — the app just uses the chosen email).
 */
class GoogleAccountModule(private val context: ReactApplicationContext) :
    ReactContextBaseJavaModule(context) {

  private var pending: Promise? = null

  private val listener =
      object : BaseActivityEventListener() {
        override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
          if (requestCode != REQUEST_CODE) return
          val promise = pending ?: return
          pending = null
          val email = data?.getStringExtra(AccountManager.KEY_ACCOUNT_NAME)
          if (resultCode == Activity.RESULT_OK && !email.isNullOrBlank()) {
            promise.resolve(email)
          } else {
            promise.reject("cancelled", "No account was chosen")
          }
        }
      }

  init {
    context.addActivityEventListener(listener)
  }

  override fun getName() = "GoogleAccount"

  @ReactMethod
  fun pickAccount(promise: Promise) {
    val activity = currentActivity
    if (activity == null) {
      promise.reject("no_activity", "The app is not in the foreground")
      return
    }
    pending?.reject("replaced", "Another account picker was opened")
    pending = promise
    try {
      @Suppress("DEPRECATION")
      val intent =
          AccountManager.newChooseAccountIntent(
              null, null, arrayOf("com.google"), true, null, null, null, null)
      activity.startActivityForResult(intent, REQUEST_CODE)
    } catch (e: Exception) {
      pending = null
      promise.reject("unavailable", "Google accounts are not available on this phone", e)
    }
  }

  companion object {
    private const val REQUEST_CODE = 4711
  }
}

class GoogleAccountPackage : ReactPackage {
  override fun createNativeModules(context: ReactApplicationContext): List<NativeModule> =
      listOf(GoogleAccountModule(context))

  override fun createViewManagers(context: ReactApplicationContext): List<ViewManager<*, *>> =
      emptyList()
}
