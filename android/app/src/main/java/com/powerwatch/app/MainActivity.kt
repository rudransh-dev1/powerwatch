package com.powerwatch.app

import android.graphics.Color
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.*
import com.powerwatch.app.data.CitizenProfile
import com.powerwatch.app.data.DeptAccount
import com.powerwatch.app.ui.*

private enum class Screen {
    HOME,
    CITIZEN_AUTH,
    CITIZEN_DASHBOARD,
    DEPT_AUTH,
    DEPT_DASHBOARD,
    ADMIN_LOGIN,
    ADMIN_DASHBOARD
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            var screen by remember { mutableStateOf(Screen.HOME) }
            var citizenProfile by remember { mutableStateOf<CitizenProfile?>(null) }
            var deptAccount by remember { mutableStateOf<DeptAccount?>(null) }

            val isDarkScreen = screen == Screen.HOME ||
                screen == Screen.ADMIN_LOGIN ||
                screen == Screen.ADMIN_DASHBOARD

            LaunchedEffect(isDarkScreen) {
                if (isDarkScreen) {
                    enableEdgeToEdge(
                        statusBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
                        navigationBarStyle = SystemBarStyle.dark(Color.TRANSPARENT)
                    )
                } else {
                    enableEdgeToEdge(
                        statusBarStyle = SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT),
                        navigationBarStyle = SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT)
                    )
                }
            }

            when (screen) {
                Screen.HOME -> HomeScreen(
                    onOpenCitizen = { screen = Screen.CITIZEN_AUTH },
                    onOpenDept = { screen = Screen.DEPT_AUTH },
                    onOpenAdmin = { screen = Screen.ADMIN_LOGIN }
                )
                Screen.CITIZEN_AUTH -> CitizenAuthScreen(
                    onBack = { screen = Screen.HOME },
                    onSignedIn = {
                        citizenProfile = it
                        screen = Screen.CITIZEN_DASHBOARD
                    }
                )
                Screen.CITIZEN_DASHBOARD -> CitizenDashboardScreen(
                    profile = citizenProfile!!,
                    onUpdateProfile = { citizenProfile = it },
                    onSignOut = {
                        citizenProfile = null
                        screen = Screen.HOME
                    }
                )
                Screen.DEPT_AUTH -> DeptAuthScreen(
                    onBack = { screen = Screen.HOME },
                    onSignedIn = {
                        deptAccount = it
                        screen = Screen.DEPT_DASHBOARD
                    }
                )
                Screen.DEPT_DASHBOARD -> DeptDashboardScreen(
                    dept = deptAccount!!,
                    onSignOut = {
                        deptAccount = null
                        screen = Screen.HOME
                    }
                )
                Screen.ADMIN_LOGIN -> AdminLoginScreen(
                    onBack = { screen = Screen.HOME },
                    onSignedIn = { screen = Screen.ADMIN_DASHBOARD }
                )
                Screen.ADMIN_DASHBOARD -> AdminDashboardScreen(
                    onSignOut = { screen = Screen.HOME }
                )
            }
        }
    }
}
