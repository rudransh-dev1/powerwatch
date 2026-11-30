package com.powerwatch.app.ui

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.powerwatch.app.data.*
import kotlinx.coroutines.launch

@Composable
fun CitizenAuthScreen(
    onBack: () -> Unit,
    onSignedIn: (CitizenProfile) -> Unit
) {
    val scope = rememberCoroutineScope()
    var isSignUp by remember { mutableStateOf(false) }
    var name by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var area by remember { mutableStateOf(SERVICE_AREAS.first()) }
    var place by remember { mutableStateOf(AREA_PLACES[SERVICE_AREAS.first()]!!.first()) }
    var customPlace by remember { mutableStateOf("") }
    var localityType by remember { mutableStateOf("city") }

    var otpStep by remember { mutableStateOf(false) }
    var otpInput by remember { mutableStateOf("") }
    var generatedOtp by remember { mutableStateOf("") }
    var pendingProfile by remember { mutableStateOf<CitizenProfile?>(null) }

    var loading by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(PwColors.BgLight)
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(20.dp)
    ) {
        IconButton(onClick = onBack) {
            Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = "Back", tint = PwColors.TextLight)
        }

        Text("NagrikConnect", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = PwColors.TextLight)
        Text("Citizen Outage Reporting Portal", fontSize = 13.sp, color = PwColors.MutedLight)
        Spacer(Modifier.height(16.dp))

        if (!otpStep) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(8.dp))
                    .background(PwColors.SurfaceLight)
                    .border(1.dp, PwColors.BorderLight, RoundedCornerShape(8.dp))
                    .padding(4.dp)
            ) {
                listOf(false to "Sign In", true to "Sign Up").forEach { (tabVal, label) ->
                    Button(
                        onClick = { isSignUp = tabVal; error = null },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (isSignUp == tabVal) PwColors.TextLight else Color.Transparent,
                            contentColor = if (isSignUp == tabVal) Color.White else PwColors.MutedLight
                        ),
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(6.dp),
                        elevation = null
                    ) { Text(label, fontSize = 13.sp, fontWeight = FontWeight.SemiBold) }
                }
            }
            Spacer(Modifier.height(14.dp))
        }

        if (error != null) {
            Text(
                error!!,
                color = PwColors.CriticalRed,
                fontSize = 12.sp,
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(8.dp))
                    .background(PwColors.CriticalRed.copy(alpha = 0.1f))
                    .padding(10.dp)
            )
            Spacer(Modifier.height(10.dp))
        }

        LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            if (otpStep) {
                item {
                    Text(
                        "Enter 6-Digit OTP (Code: $generatedOtp)",
                        fontSize = 13.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = PwColors.AccentLight
                    )
                    Spacer(Modifier.height(8.dp))
                    OutlinedTextField(
                        value = otpInput,
                        onValueChange = { if (it.length <= 6) otpInput = it },
                        label = { Text("6-Digit OTP") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    Spacer(Modifier.height(12.dp))
                    Button(
                        onClick = {
                            if (otpInput.trim() != generatedOtp) {
                                error = "Invalid OTP"
                                return@Button
                            }
                            loading = true
                            scope.launch {
                                val prof = pendingProfile!!
                                if (isSignUp) SupabaseApi.upsertCitizen(prof)
                                loading = false
                                onSignedIn(prof)
                            }
                        },
                        enabled = !loading,
                        colors = ButtonDefaults.buttonColors(containerColor = PwColors.TextLight),
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(8.dp)
                    ) { Text(if (loading) "Verifying..." else "Verify & Continue") }
                }
            } else {
                if (isSignUp) {
                    item {
                        OutlinedTextField(
                            value = name,
                            onValueChange = { name = it },
                            label = { Text("Full Name") },
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                    item {
                        DropdownSelector("City / Area", area, SERVICE_AREAS) { selected ->
                            area = selected
                            place = AREA_PLACES[selected]?.firstOrNull() ?: "Other"
                        }
                    }
                    item {
                        DropdownSelector("Place in $area", place, AREA_PLACES[area] ?: listOf("Other")) {
                            place = it
                        }
                    }
                    if (place == "Other") {
                        item {
                            OutlinedTextField(
                                value = customPlace,
                                onValueChange = { customPlace = it },
                                label = { Text("Specify Village / Street") },
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                    }
                    item {
                        DropdownSelector("Locality Type", localityType, listOf("city", "village")) {
                            localityType = it
                        }
                    }
                }
                item {
                    OutlinedTextField(
                        value = email,
                        onValueChange = { email = it },
                        label = { Text("Gmail / Email") },
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                item {
                    OutlinedTextField(
                        value = password,
                        onValueChange = { password = it },
                        label = { Text("Password") },
                        visualTransformation = PasswordVisualTransformation(),
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                item {
                    Button(
                        onClick = {
                            error = null
                            val cleanEmail = email.trim().lowercase()
                            if (cleanEmail.isBlank() || password.length < 4) {
                                error = "Enter valid email and password (4+ chars)"
                                return@Button
                            }
                            loading = true
                            scope.launch {
                                val existing = SupabaseApi.fetchCitizenByEmail(cleanEmail)
                                if (isSignUp) {
                                    if (existing != null) {
                                        error = "Account already exists. Switch to Sign In."
                                        loading = false
                                        return@launch
                                    }
                                    val finalPlace = if (place == "Other") customPlace.trim() else place
                                    pendingProfile = CitizenProfile(
                                        name = name.trim().ifBlank { "Citizen" },
                                        email = cleanEmail,
                                        area = area,
                                        location = finalPlace.ifBlank { area },
                                        locationType = localityType
                                    )
                                } else {
                                    if (existing == null) {
                                        error = "No account found. Switch to Sign Up."
                                        loading = false
                                        return@launch
                                    }
                                    pendingProfile = existing
                                }
                                generatedOtp = (100000..999999).random().toString()
                                otpStep = true
                                loading = false
                            }
                        },
                        enabled = !loading,
                        colors = ButtonDefaults.buttonColors(containerColor = PwColors.TextLight),
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(8.dp)
                    ) {
                        Text(if (loading) "Sending OTP..." else if (isSignUp) "Sign Up & Send OTP" else "Sign In & Send OTP")
                    }
                }
            }
        }
    }
}

@Composable
fun CitizenDashboardScreen(
    profile: CitizenProfile,
    onUpdateProfile: (CitizenProfile) -> Unit,
    onSignOut: () -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var navTab by remember { mutableStateOf(0) } // 0 Dash, 1 History, 2 Rewards, 3 Leaderboard, 4 Profile
    var complaints by remember { mutableStateOf<List<Complaint>>(emptyList()) }
    var citizens by remember { mutableStateOf<List<CitizenProfile>>(emptyList()) }
    var rewards by remember { mutableStateOf<List<RewardTransaction>>(emptyList()) }
    var showReportForm by remember { mutableStateOf(false) }

    // Report form state
    var title by remember { mutableStateOf("") }
    var desc by remember { mutableStateOf("") }
    var category by remember { mutableStateOf("Power Outage") }
    var severity by remember { mutableStateOf("critical") }
    var reportArea by remember { mutableStateOf(profile.area) }
    var reportPlace by remember { mutableStateOf(profile.location) }
    var photoUri by remember { mutableStateOf<Uri?>(null) }
    var submitting by remember { mutableStateOf(false) }

    // Profile edit state
    var editName by remember { mutableStateOf(profile.name) }
    var editArea by remember { mutableStateOf(profile.area) }
    var editPlace by remember { mutableStateOf(profile.location) }
    var savedMsg by remember { mutableStateOf(false) }

    val picker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) {
        photoUri = it
    }

    fun refresh() {
        scope.launch {
            complaints = SupabaseApi.fetchAllComplaints()
            citizens = SupabaseApi.fetchAllCitizens()
            rewards = SupabaseApi.fetchRewardTransactions().filter {
                it.userEmail.equals(profile.email, ignoreCase = true)
            }
            SupabaseApi.fetchCitizenByEmail(profile.email)?.let { onUpdateProfile(it) }
        }
    }

    LaunchedEffect(Unit) { refresh() }

    if (showReportForm) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(PwColors.BgLight)
                .statusBarsPadding()
                .navigationBarsPadding()
                .padding(16.dp)
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = { showReportForm = false }) {
                    Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = "Back", tint = PwColors.TextLight)
                }
                Text("Report Outage", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = PwColors.TextLight)
            }
            Spacer(Modifier.height(10.dp))
            LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                item {
                    OutlinedTextField(
                        value = title,
                        onValueChange = { title = it },
                        label = { Text("Issue Title") },
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                item {
                    DropdownSelector("Category", category, listOf("Power Outage", "Transformer", "Voltage Fluctuation", "Street Light", "Wiring Issue")) {
                        category = it
                    }
                }
                item {
                    DropdownSelector("Severity", severity, listOf("critical", "moderate", "minor")) {
                        severity = it
                    }
                }
                item {
                    DropdownSelector("City / Area", reportArea, SERVICE_AREAS) {
                        reportArea = it
                        reportPlace = AREA_PLACES[it]?.firstOrNull() ?: "Other"
                    }
                }
                item {
                    DropdownSelector("Place in $reportArea", reportPlace, AREA_PLACES[reportArea] ?: listOf("Other")) {
                        reportPlace = it
                    }
                }
                item {
                    OutlinedTextField(
                        value = desc,
                        onValueChange = { desc = it },
                        label = { Text("Description") },
                        modifier = Modifier.fillMaxWidth(),
                        minLines = 3
                    )
                }
                item {
                    OutlinedButton(
                        onClick = { picker.launch("image/*") },
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(if (photoUri != null) "Outage Photo Selected" else "Attach Outage Photo")
                    }
                }
                item {
                    Button(
                        onClick = {
                            if (title.isBlank()) return@Button
                            submitting = true
                            scope.launch {
                                val uploaded = photoUri?.let {
                                    SupabaseApi.uploadImageUri(context, "outage-photos", it, "pw")
                                }
                                SupabaseApi.submitComplaint(
                                    title = title.trim(),
                                    description = desc.trim(),
                                    category = category,
                                    severity = severity,
                                    locationType = profile.locationType,
                                    area = reportArea,
                                    location = reportPlace,
                                    reporterName = profile.name,
                                    reporterEmail = profile.email,
                                    photoUrl = uploaded
                                )
                                submitting = false
                                title = ""; desc = ""; photoUri = null
                                showReportForm = false
                                refresh()
                            }
                        },
                        enabled = !submitting,
                        colors = ButtonDefaults.buttonColors(containerColor = PwColors.TextLight),
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(8.dp)
                    ) {
                        Text(if (submitting) "Submitting..." else "Submit Report (+25 pts on resolution)")
                    }
                }
            }
        }
        return
    }

    val areaOutages = complaints.filter {
        it.area.equals(profile.area, ignoreCase = true) && it.status != "resolved"
    }
    val myReports = complaints.filter {
        it.reporterEmail.equals(profile.email, ignoreCase = true) &&
            it.area.equals(profile.area, ignoreCase = true)
    }

    Scaffold(
        containerColor = PwColors.BgLight,
        bottomBar = {
            NavigationBar(containerColor = PwColors.SurfaceLight) {
                listOf(
                    Triple(0, "Home", Icons.Outlined.Dashboard),
                    Triple(1, "History", Icons.Outlined.History),
                    Triple(2, "Rewards", Icons.Outlined.CardGiftcard),
                    Triple(3, "Ranks", Icons.Outlined.EmojiEvents),
                    Triple(4, "Profile", Icons.Outlined.Person)
                ).forEach { (idx, label, icon) ->
                    NavigationBarItem(
                        selected = navTab == idx,
                        onClick = { navTab = idx },
                        icon = { Icon(icon, contentDescription = label) },
                        label = { Text(label, fontSize = 10.sp) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = PwColors.AccentLight,
                            selectedTextColor = PwColors.TextLight,
                            unselectedIconColor = PwColors.MutedLight,
                            unselectedTextColor = PwColors.MutedLight,
                            indicatorColor = PwColors.BgLight
                        )
                    )
                }
            }
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(16.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text("NagrikConnect", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = PwColors.TextLight)
                    Text("${profile.name} • ${profile.area} — ${profile.location}", fontSize = 12.sp, color = PwColors.MutedLight)
                }
                Row {
                    IconButton(onClick = { refresh() }) {
                        Icon(Icons.Outlined.Refresh, contentDescription = "Refresh", tint = PwColors.MutedLight)
                    }
                    TextButton(onClick = onSignOut) { Text("Logout", color = PwColors.CriticalRed, fontSize = 12.sp) }
                }
            }

            Spacer(Modifier.height(10.dp))

            when (navTab) {
                0 -> {
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        KpiTile("My Reports", "${myReports.size}", Icons.Outlined.Description, Modifier.weight(1f))
                        KpiTile("Resolved", "${myReports.count { it.status == "resolved" }}", Icons.Outlined.CheckCircle, Modifier.weight(1f))
                    }
                    Spacer(Modifier.height(8.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        KpiTile("Active", "${myReports.count { it.status != "resolved" }}", Icons.Outlined.Schedule, Modifier.weight(1f))
                        KpiTile("Points", "${profile.points}", Icons.Outlined.CardGiftcard, Modifier.weight(1f))
                    }
                    Spacer(Modifier.height(10.dp))
                    Button(
                        onClick = { showReportForm = true },
                        colors = ButtonDefaults.buttonColors(containerColor = PwColors.TextLight),
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(8.dp)
                    ) {
                        Icon(Icons.Outlined.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("Report Power Outage")
                    }
                    Spacer(Modifier.height(12.dp))
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        item {
                            Text("Active Outages in ${profile.area} (${areaOutages.size})", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = PwColors.TextLight)
                        }
                        if (areaOutages.isEmpty()) {
                            item {
                                Column(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(PwColors.SurfaceLight)
                                        .border(1.dp, PwColors.BorderLight, RoundedCornerShape(10.dp))
                                        .padding(20.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally
                                ) {
                                    Icon(Icons.Outlined.CheckCircle, contentDescription = null, tint = PwColors.ResolvedGreen, modifier = Modifier.size(26.dp))
                                    Spacer(Modifier.height(6.dp))
                                    Text("No active outages in ${profile.area}", fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = PwColors.TextLight)
                                    Text("Tap Report Power Outage above if electricity is out.", fontSize = 11.sp, color = PwColors.MutedLight)
                                }
                            }
                        } else {
                            items(areaOutages) { c ->
                                val liked = profile.likedComplaintIds.contains(c.id)
                                Column(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(PwColors.SurfaceLight)
                                        .border(1.dp, PwColors.BorderLight, RoundedCornerShape(10.dp))
                                        .padding(14.dp)
                                ) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween
                                    ) {
                                        MonoId(c.id)
                                        StatusPill(c.status)
                                    }
                                    Spacer(Modifier.height(4.dp))
                                    Text(c.title, fontSize = 14.sp, fontWeight = FontWeight.SemiBold, color = PwColors.TextLight)
                                    Text("${c.location} • Officer: ${c.assignedOfficerName}", fontSize = 12.sp, color = PwColors.MutedLight)
                                    Spacer(Modifier.height(6.dp))
                                    SlaBadge(c.slaDeadline, c.status)
                                    Spacer(Modifier.height(8.dp))
                                    OutlinedButton(
                                        onClick = {
                                            scope.launch {
                                                SupabaseApi.toggleAffected(c, profile)?.let { onUpdateProfile(it) }
                                                refresh()
                                            }
                                        },
                                        shape = RoundedCornerShape(8.dp)
                                    ) {
                                        Icon(Icons.Outlined.ThumbUp, contentDescription = null, modifier = Modifier.size(14.dp))
                                        Spacer(Modifier.width(6.dp))
                                        Text(
                                            "${if (liked) "I'm Affected" else "I'm Also Affected"} (${c.affectedCount})",
                                            fontSize = 12.sp,
                                            fontFamily = FontFamily.Monospace
                                        )
                                    }
                                }
                            }
                        }
                        item {
                            Spacer(Modifier.height(4.dp))
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(PwColors.SurfaceLight)
                                    .border(1.dp, PwColors.BorderLight, RoundedCornerShape(10.dp))
                                    .padding(14.dp)
                            ) {
                                val nextTarget = when {
                                    profile.points >= 300 -> 500
                                    profile.points >= 150 -> 300
                                    profile.points >= 50 -> 150
                                    else -> 50
                                }
                                val tierName = when {
                                    profile.points >= 300 -> "Guardian"
                                    profile.points >= 150 -> "Watchdog"
                                    profile.points >= 50 -> "Scout"
                                    else -> "Novice"
                                }
                                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                    Text("Reward Tier: $tierName", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = PwColors.TextLight)
                                    Text("${profile.points} / $nextTarget pts", fontFamily = FontFamily.Monospace, fontSize = 12.sp, color = PwColors.AccentLight)
                                }
                                Spacer(Modifier.height(8.dp))
                                LinearProgressIndicator(
                                    progress = { (profile.points.toFloat() / nextTarget).coerceIn(0f, 1f) },
                                    color = PwColors.AccentLight,
                                    trackColor = PwColors.BgLight,
                                    modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(50))
                                )
                                Spacer(Modifier.height(6.dp))
                                Text("Earn +25 pts when your outage report is resolved.", fontSize = 11.sp, color = PwColors.MutedLight)
                            }
                        }
                    }
                }
                1 -> {
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        item { Text("My Complaint History (${myReports.size})", fontSize = 15.sp, fontWeight = FontWeight.Bold, color = PwColors.TextLight) }
                        if (myReports.isEmpty()) {
                            item { Text("No reports submitted yet.", fontSize = 13.sp, color = PwColors.MutedLight) }
                        } else {
                            items(myReports) { c ->
                                Column(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(PwColors.SurfaceLight)
                                        .border(1.dp, PwColors.BorderLight, RoundedCornerShape(10.dp))
                                        .padding(14.dp)
                                ) {
                                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                        MonoId(c.id)
                                        StatusPill(c.status)
                                    }
                                    Spacer(Modifier.height(4.dp))
                                    Text(c.title, fontSize = 14.sp, fontWeight = FontWeight.SemiBold, color = PwColors.TextLight)
                                    Text("${c.area} — ${c.location}", fontSize = 12.sp, color = PwColors.MutedLight)
                                    if (c.resolutionPhotoUrl != null) {
                                        Spacer(Modifier.height(6.dp))
                                        Text("Resolution Proof:", fontSize = 11.sp, color = PwColors.ResolvedGreen, fontWeight = FontWeight.SemiBold)
                                        AsyncImage(
                                            model = c.resolutionPhotoUrl,
                                            contentDescription = "Resolution Proof",
                                            modifier = Modifier.fillMaxWidth().height(130.dp).clip(RoundedCornerShape(8.dp))
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
                2 -> {
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        item {
                            KpiTile("Available Reward Balance", "${profile.points} pts", Icons.Outlined.CardGiftcard)
                        }
                        item {
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(PwColors.SurfaceLight)
                                    .border(1.dp, PwColors.BorderLight, RoundedCornerShape(10.dp))
                                    .padding(14.dp)
                            ) {
                                Text("Electricity Bill Deduction Tiers", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = PwColors.TextLight)
                                Text("+25 pts on resolution • +5 pts for confirmed area outages", fontSize = 11.sp, color = PwColors.MutedLight)
                                Spacer(Modifier.height(8.dp))
                                listOf("50 pts" to "₹25 off", "100 pts" to "₹50 off", "200 pts" to "₹120 off", "500 pts" to "₹350 off").forEach { (pts, rs) ->
                                    Row(
                                        modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween
                                    ) {
                                        Text(pts, fontFamily = FontFamily.Monospace, fontSize = 13.sp, color = PwColors.TextLight)
                                        Text(rs, fontFamily = FontFamily.Monospace, fontSize = 13.sp, fontWeight = FontWeight.Bold, color = PwColors.ResolvedGreen)
                                    }
                                }
                            }
                        }
                        item { Text("Points History (${rewards.size})", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = PwColors.TextLight) }
                        items(rewards) { tx ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(PwColors.SurfaceLight)
                                    .border(1.dp, PwColors.BorderLight, RoundedCornerShape(8.dp))
                                    .padding(12.dp),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text(tx.action, fontSize = 13.sp, color = PwColors.TextLight)
                                Text("+${tx.points}", fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold, color = PwColors.ResolvedGreen)
                            }
                        }
                    }
                }
                3 -> {
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        item { Text("Community Leaderboard", fontSize = 15.sp, fontWeight = FontWeight.Bold, color = PwColors.TextLight) }
                        items(citizens.withIndex().toList()) { (idx, c) ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(PwColors.SurfaceLight)
                                    .border(1.dp, PwColors.BorderLight, RoundedCornerShape(8.dp))
                                    .padding(12.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column {
                                    Text("#${idx + 1} ${c.name}", fontSize = 14.sp, fontWeight = FontWeight.SemiBold, color = PwColors.TextLight)
                                    Text("${c.area} — ${c.location}", fontSize = 11.sp, color = PwColors.MutedLight)
                                }
                                Text("${c.points} pts", fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold, color = PwColors.AccentLight)
                            }
                        }
                    }
                }
                4 -> {
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        item { Text("My Profile", fontSize = 15.sp, fontWeight = FontWeight.Bold, color = PwColors.TextLight) }
                        item {
                            OutlinedTextField(value = editName, onValueChange = { editName = it }, label = { Text("Full Name") }, modifier = Modifier.fillMaxWidth())
                        }
                        item {
                            DropdownSelector("City / Area", editArea, SERVICE_AREAS) {
                                editArea = it
                                editPlace = AREA_PLACES[it]?.firstOrNull() ?: "Other"
                            }
                        }
                        item {
                            DropdownSelector("Place in $editArea", editPlace, AREA_PLACES[editArea] ?: listOf("Other")) {
                                editPlace = it
                            }
                        }
                        item {
                            Button(
                                onClick = {
                                    scope.launch {
                                        val updated = profile.copy(name = editName.trim(), area = editArea, location = editPlace)
                                        SupabaseApi.upsertCitizen(updated)
                                        onUpdateProfile(updated)
                                        savedMsg = true
                                    }
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = PwColors.TextLight),
                                modifier = Modifier.fillMaxWidth()
                            ) { Text("Save Profile") }
                            if (savedMsg) Text("Profile saved.", color = PwColors.ResolvedGreen, fontSize = 12.sp)
                        }
                    }
                }
            }
        }
    }
}
