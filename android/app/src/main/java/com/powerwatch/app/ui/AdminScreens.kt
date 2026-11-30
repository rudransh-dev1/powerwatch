package com.powerwatch.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.automirrored.outlined.Logout
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.powerwatch.app.data.*
import kotlinx.coroutines.launch

@Composable
fun AdminLoginScreen(
    onBack: () -> Unit,
    onSignedIn: () -> Unit
) {
    var username by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var error by remember { mutableStateOf<String?>(null) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(PwColors.BgDark)
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(20.dp)
    ) {
        IconButton(onClick = onBack) {
            Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = "Back", tint = PwColors.TextDark)
        }
        Spacer(Modifier.height(10.dp))
        Text("VidyutSuchi HQ", fontSize = 26.sp, fontWeight = FontWeight.Bold, color = PwColors.TextDark)
        Text("Higher Authority Access (No OTP)", fontSize = 13.sp, color = PwColors.MutedDark)
        Spacer(Modifier.height(20.dp))

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp))
                .background(PwColors.SurfaceDark)
                .border(1.dp, PwColors.BorderDark, RoundedCornerShape(12.dp))
                .padding(18.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            if (error != null) {
                Text(error!!, color = PwColors.CriticalRed, fontSize = 12.sp)
            }

            OutlinedTextField(
                value = username,
                onValueChange = { username = it },
                label = { Text("Username", color = PwColors.MutedDark) },
                colors = OutlinedTextFieldDefaults.colors(
                    focusedTextColor = PwColors.TextDark,
                    unfocusedTextColor = PwColors.TextDark,
                    focusedBorderColor = PwColors.AccentDark,
                    unfocusedBorderColor = PwColors.BorderDark
                ),
                modifier = Modifier.fillMaxWidth()
            )
            OutlinedTextField(
                value = password,
                onValueChange = { password = it },
                label = { Text("Password", color = PwColors.MutedDark) },
                visualTransformation = PasswordVisualTransformation(),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedTextColor = PwColors.TextDark,
                    unfocusedTextColor = PwColors.TextDark,
                    focusedBorderColor = PwColors.AccentDark,
                    unfocusedBorderColor = PwColors.BorderDark
                ),
                modifier = Modifier.fillMaxWidth()
            )
            Button(
                onClick = {
                    if (username.trim() == "rudransh" && password == "rudranshdev") {
                        onSignedIn()
                    } else {
                        error = "Invalid credentials."
                    }
                },
                colors = ButtonDefaults.buttonColors(
                    containerColor = PwColors.AccentDark,
                    contentColor = PwColors.BgDark
                ),
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(8.dp)
            ) {
                Text("Access Control Panel", fontWeight = FontWeight.Bold)
            }
        }
    }
}

private data class AdminNavItem(
    val index: Int,
    val label: String,
    val icon: ImageVector
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AdminDashboardScreen(onSignOut: () -> Unit) {
    val scope = rememberCoroutineScope()
    val drawerState = rememberDrawerState(initialValue = DrawerValue.Closed)
    var tab by remember { mutableStateOf(0) } // 0 Overview, 1 Escalated, 2 Complaints, 3 Depts, 4 Users, 5 Rewards, 6 Settings
    var allComplaints by remember { mutableStateOf<List<Complaint>>(emptyList()) }
    var depts by remember { mutableStateOf<List<DeptAccount>>(emptyList()) }
    var citizens by remember { mutableStateOf<List<CitizenProfile>>(emptyList()) }
    var rewards by remember { mutableStateOf<List<RewardTransaction>>(emptyList()) }
    var statusFilter by remember { mutableStateOf("all") }

    var warningTarget by remember { mutableStateOf<Complaint?>(null) }
    var warningMsg by remember { mutableStateOf("") }
    var formatClicks by remember { mutableStateOf(0) }
    var toast by remember { mutableStateOf<String?>(null) }

    fun refresh() {
        scope.launch {
            allComplaints = SupabaseApi.fetchAllComplaints()
            depts = SupabaseApi.fetchDeptAccounts()
            citizens = SupabaseApi.fetchAllCitizens()
            rewards = SupabaseApi.fetchRewardTransactions()
        }
    }

    LaunchedEffect(Unit) { refresh() }

    val escalated = allComplaints.filter { it.status == "escalated" }

    val navItems = listOf(
        AdminNavItem(0, "Dashboard", Icons.Outlined.Dashboard),
        AdminNavItem(1, "Escalated Cases (${escalated.size})", Icons.Outlined.Warning),
        AdminNavItem(2, "All Complaints (${allComplaints.size})", Icons.Outlined.ListAlt),
        AdminNavItem(3, "Departments (${depts.count { it.status == "pending" }})", Icons.Outlined.Business),
        AdminNavItem(4, "Citizens / Users (${citizens.size})", Icons.Outlined.People),
        AdminNavItem(5, "Rewards Ledger", Icons.Outlined.CardGiftcard),
        AdminNavItem(6, "SLA & Format Settings", Icons.Outlined.Settings)
    )

    if (warningTarget != null) {
        AlertDialog(
            onDismissRequest = { warningTarget = null },
            containerColor = PwColors.SurfaceDark,
            title = { Text("Send Warning (#${warningTarget!!.id})", color = PwColors.TextDark, fontSize = 16.sp) },
            text = {
                Column {
                    Text(
                        "To: ${warningTarget!!.assignedOfficerName} (${warningTarget!!.area})",
                        color = PwColors.MutedDark,
                        fontSize = 12.sp
                    )
                    Spacer(Modifier.height(8.dp))
                    OutlinedTextField(
                        value = warningMsg,
                        onValueChange = { warningMsg = it },
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedTextColor = PwColors.TextDark,
                            unfocusedTextColor = PwColors.TextDark
                        ),
                        minLines = 3
                    )
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        val target = warningTarget!!
                        scope.launch {
                            SupabaseApi.sendOfficerWarning(target, warningMsg.trim())
                            toast = "Warning sent to ${target.assignedOfficerName}."
                            warningTarget = null
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = PwColors.AccentDark, contentColor = PwColors.BgDark)
                ) { Text("Send Warning", fontWeight = FontWeight.Bold) }
            },
            dismissButton = {
                TextButton(onClick = { warningTarget = null }) { Text("Cancel", color = PwColors.MutedDark) }
            }
        )
    }

    ModalNavigationDrawer(
        drawerState = drawerState,
        drawerContent = {
            ModalDrawerSheet(
                drawerContainerColor = PwColors.SurfaceDark,
                drawerContentColor = PwColors.TextDark,
                modifier = Modifier.width(280.dp)
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxHeight()
                        .padding(16.dp),
                    verticalArrangement = Arrangement.SpaceBetween
                ) {
                    Column {
                        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(vertical = 8.dp)) {
                            Box(
                                modifier = Modifier
                                    .size(34.dp)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(PwColors.AccentDark),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Outlined.Bolt, contentDescription = null, tint = PwColors.BgDark, modifier = Modifier.size(18.dp))
                            }
                            Spacer(Modifier.width(10.dp))
                            Column {
                                Text("VidyutSuchi", color = PwColors.TextDark, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                                Text("HQ CONTROL", color = PwColors.MutedDark, fontSize = 10.sp, letterSpacing = 1.sp)
                            }
                        }

                        HorizontalDivider(color = PwColors.BorderDark, modifier = Modifier.padding(vertical = 10.dp))

                        navItems.forEach { item ->
                            val selected = tab == item.index
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(if (selected) PwColors.BgDark else Color.Transparent)
                                    .then(
                                        if (selected) Modifier.border(1.dp, PwColors.BorderDark, RoundedCornerShape(8.dp))
                                        else Modifier
                                    )
                                    .clickable {
                                        tab = item.index
                                        scope.launch { drawerState.close() }
                                    }
                                    .padding(horizontal = 12.dp, vertical = 11.dp)
                            ) {
                                Icon(
                                    item.icon,
                                    contentDescription = null,
                                    tint = if (selected) PwColors.AccentDark else PwColors.MutedDark,
                                    modifier = Modifier.size(18.dp)
                                )
                                Spacer(Modifier.width(10.dp))
                                Text(
                                    item.label,
                                    color = if (selected) PwColors.TextDark else PwColors.MutedDark,
                                    fontSize = 13.sp,
                                    fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Normal
                                )
                            }
                            Spacer(Modifier.height(4.dp))
                        }
                    }

                    Column {
                        HorizontalDivider(color = PwColors.BorderDark, modifier = Modifier.padding(vertical = 10.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Box(
                                    modifier = Modifier.size(32.dp).clip(CircleShape).background(PwColors.AccentDark),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text("R", color = PwColors.BgDark, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                }
                                Spacer(Modifier.width(8.dp))
                                Column {
                                    Text("Rudransh", color = PwColors.TextDark, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                                    Text("Super Admin", color = PwColors.MutedDark, fontSize = 11.sp)
                                }
                            }
                            IconButton(onClick = onSignOut) {
                                Icon(Icons.AutoMirrored.Outlined.Logout, contentDescription = "Logout", tint = PwColors.CriticalRed)
                            }
                        }
                    }
                }
            }
        }
    ) {
        Scaffold(
            containerColor = PwColors.BgDark,
            topBar = {
                TopAppBar(
                    colors = TopAppBarDefaults.topAppBarColors(
                        containerColor = PwColors.SurfaceDark,
                        titleContentColor = PwColors.TextDark
                    ),
                    navigationIcon = {
                        IconButton(onClick = { scope.launch { drawerState.open() } }) {
                            Icon(Icons.Outlined.Menu, contentDescription = "Open Menu", tint = PwColors.TextDark)
                        }
                    },
                    title = {
                        Column {
                            Text(navItems[tab].label, fontSize = 16.sp, fontWeight = FontWeight.Bold, color = PwColors.TextDark)
                            Text("VidyutSuchi HQ Admin", fontSize = 11.sp, color = PwColors.MutedDark)
                        }
                    },
                    actions = {
                        IconButton(onClick = { refresh() }) {
                            Icon(Icons.Outlined.Refresh, contentDescription = "Refresh", tint = PwColors.MutedDark)
                        }
                    }
                )
            }
        ) { padding ->
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(padding)
                    .padding(16.dp)
            ) {
                if (toast != null) {
                    Text(
                        toast!!,
                        color = PwColors.ResolvedGreen,
                        fontSize = 12.sp,
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(8.dp))
                            .background(PwColors.ResolvedGreen.copy(alpha = 0.12f))
                            .padding(10.dp)
                    )
                    Spacer(Modifier.height(10.dp))
                }

                LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    when (tab) {
                        0 -> {
                            item {
                                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                    KpiTile("Complaints", "${allComplaints.size}", Icons.Outlined.Description, Modifier.weight(1f), dark = true)
                                    KpiTile("Escalated", "${escalated.size}", Icons.Outlined.Warning, Modifier.weight(1f), dark = true)
                                }
                            }
                            item {
                                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                    KpiTile("Verified Depts", "${depts.count { it.status == "approved" }}", Icons.Outlined.Business, Modifier.weight(1f), dark = true)
                                    KpiTile("Citizens", "${citizens.size}", Icons.Outlined.People, Modifier.weight(1f), dark = true)
                                }
                            }
                            item {
                                Spacer(Modifier.height(4.dp))
                                Text("Recent Complaints", color = PwColors.TextDark, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                            }
                            if (allComplaints.isEmpty()) {
                                item { DarkEmptyState("No complaints submitted yet.", Icons.Outlined.Inbox) }
                            } else {
                                items(allComplaints.take(6)) { c ->
                                    Column(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(PwColors.SurfaceDark)
                                            .border(1.dp, PwColors.BorderDark, RoundedCornerShape(10.dp))
                                            .padding(14.dp)
                                    ) {
                                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                            MonoId(c.id, PwColors.AccentDark)
                                            StatusPill(c.status)
                                        }
                                        Spacer(Modifier.height(4.dp))
                                        Text(c.title, color = PwColors.TextDark, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                                        Text("${c.area} — ${c.location} • Officer: ${c.assignedOfficerName}", color = PwColors.MutedDark, fontSize = 12.sp)
                                    }
                                }
                            }
                        }
                        1 -> {
                            if (escalated.isEmpty()) {
                                item { DarkEmptyState("No SLA-breached escalations right now.", Icons.Outlined.CheckCircle) }
                            } else {
                                items(escalated) { c ->
                                    Column(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(PwColors.SurfaceDark)
                                            .border(1.dp, PwColors.CriticalRed.copy(alpha = 0.6f), RoundedCornerShape(10.dp))
                                            .padding(14.dp)
                                    ) {
                                        MonoId(c.id, PwColors.CriticalRed)
                                        Text(c.title, color = PwColors.TextDark, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                                        Text(
                                            "Area: ${c.area} • Responsible: ${c.assignedOfficerName} (${c.assignedDeptName})",
                                            color = PwColors.MutedDark,
                                            fontSize = 12.sp
                                        )
                                        Spacer(Modifier.height(8.dp))
                                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                            Button(
                                                onClick = {
                                                    warningTarget = c
                                                    warningMsg = "SLA breached for #${c.id} in ${c.area}. Immediate resolution required."
                                                },
                                                colors = ButtonDefaults.buttonColors(containerColor = PwColors.AccentDark, contentColor = PwColors.BgDark)
                                            ) { Text("Send Warning", fontSize = 12.sp, fontWeight = FontWeight.Bold) }
                                            OutlinedButton(
                                                onClick = {
                                                    scope.launch {
                                                        SupabaseApi.updateComplaintStatus(c, "resolved", null)
                                                        refresh()
                                                    }
                                                }
                                            ) { Text("Resolve", color = PwColors.ResolvedGreen, fontSize = 12.sp) }
                                        }
                                    }
                                }
                            }
                        }
                        2 -> {
                            item {
                                DropdownSelector("Filter by Status", statusFilter, listOf("all", "pending", "in_progress", "escalated", "resolved"), dark = true) {
                                    statusFilter = it
                                }
                            }
                            val filtered = if (statusFilter == "all") allComplaints else allComplaints.filter { it.status == statusFilter }
                            if (filtered.isEmpty()) {
                                item { DarkEmptyState("No complaints match this filter.", Icons.Outlined.ListAlt) }
                            } else {
                                items(filtered) { c ->
                                    Column(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(PwColors.SurfaceDark)
                                            .border(1.dp, PwColors.BorderDark, RoundedCornerShape(10.dp))
                                            .padding(14.dp)
                                    ) {
                                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                            MonoId(c.id, PwColors.AccentDark)
                                            StatusPill(c.status)
                                        }
                                        Spacer(Modifier.height(4.dp))
                                        Text(c.title, color = PwColors.TextDark, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                                        Text("${c.area} — ${c.location} • Officer: ${c.assignedOfficerName}", color = PwColors.MutedDark, fontSize = 12.sp)
                                    }
                                }
                            }
                        }
                        3 -> {
                            if (depts.isEmpty()) {
                                item { DarkEmptyState("No department registrations yet.", Icons.Outlined.Business) }
                            } else {
                                items(depts) { d ->
                                    Column(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(PwColors.SurfaceDark)
                                            .border(1.dp, PwColors.BorderDark, RoundedCornerShape(10.dp))
                                            .padding(14.dp)
                                    ) {
                                        Text("${d.fullName} — ${d.departmentName}", color = PwColors.TextDark, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                                        Text("Area: ${d.area} • ${d.email} • Status: ${d.status} • Warnings: ${d.warningsCount}", color = PwColors.MutedDark, fontSize = 12.sp)
                                        if (d.certificateUrl != null) {
                                            Spacer(Modifier.height(6.dp))
                                            AsyncImage(
                                                model = d.certificateUrl,
                                                contentDescription = "ID Certificate",
                                                modifier = Modifier.fillMaxWidth().height(120.dp).clip(RoundedCornerShape(8.dp))
                                            )
                                        }
                                        if (d.status == "pending") {
                                            Spacer(Modifier.height(8.dp))
                                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                                Button(
                                                    onClick = {
                                                        scope.launch {
                                                            SupabaseApi.updateDeptStatus(d.email, "approved")
                                                            refresh()
                                                        }
                                                    },
                                                    colors = ButtonDefaults.buttonColors(containerColor = PwColors.ResolvedGreen)
                                                ) { Text("Approve", fontSize = 12.sp) }
                                                Button(
                                                    onClick = {
                                                        scope.launch {
                                                            SupabaseApi.updateDeptStatus(d.email, "rejected")
                                                            refresh()
                                                        }
                                                    },
                                                    colors = ButtonDefaults.buttonColors(containerColor = PwColors.CriticalRed)
                                                ) { Text("Reject", fontSize = 12.sp) }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                        4 -> {
                            if (citizens.isEmpty()) {
                                item { DarkEmptyState("No registered citizens yet.", Icons.Outlined.People) }
                            } else {
                                items(citizens) { u ->
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(PwColors.SurfaceDark)
                                            .border(1.dp, PwColors.BorderDark, RoundedCornerShape(10.dp))
                                            .padding(14.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Column {
                                            Text(u.name, color = PwColors.TextDark, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                                            Text("${u.email} • ${u.area} — ${u.location}", color = PwColors.MutedDark, fontSize = 11.sp)
                                        }
                                        Text("${u.points} pts", fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold, color = PwColors.AccentDark)
                                    }
                                }
                            }
                        }
                        5 -> {
                            if (rewards.isEmpty()) {
                                item { DarkEmptyState("No reward transactions recorded yet.", Icons.Outlined.CardGiftcard) }
                            } else {
                                items(rewards) { tx ->
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(PwColors.SurfaceDark)
                                            .border(1.dp, PwColors.BorderDark, RoundedCornerShape(10.dp))
                                            .padding(14.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween
                                    ) {
                                        Column {
                                            Text("${tx.userName} — ${tx.action}", color = PwColors.TextDark, fontSize = 13.sp)
                                            Text(tx.userEmail, color = PwColors.MutedDark, fontSize = 11.sp)
                                        }
                                        Text("+${tx.points}", fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold, color = PwColors.ResolvedGreen)
                                    }
                                }
                            }
                        }
                        6 -> {
                            item {
                                Column(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(PwColors.SurfaceDark)
                                        .border(1.dp, PwColors.BorderDark, RoundedCornerShape(10.dp))
                                        .padding(16.dp)
                                ) {
                                    Text("SLA Deadlines", color = PwColors.TextDark, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                                    Spacer(Modifier.height(6.dp))
                                    listOf("City Critical: 6h", "City Moderate: 12h", "Village Critical: 12h", "Village Moderate: 24h", "Minor: 48h").forEach {
                                        Text(it, color = PwColors.MutedDark, fontSize = 12.sp, fontFamily = FontFamily.Monospace)
                                    }
                                }
                            }
                            item {
                                Column(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(PwColors.SurfaceDark)
                                        .border(1.dp, PwColors.CriticalRed.copy(alpha = 0.6f), RoundedCornerShape(10.dp))
                                        .padding(16.dp)
                                ) {
                                    Text("System Format — Clear All Data", color = PwColors.TextDark, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                                    Text("Click 3 times to wipe all Supabase records.", color = PwColors.MutedDark, fontSize = 12.sp)
                                    Spacer(Modifier.height(10.dp))
                                    Button(
                                        onClick = {
                                            val next = formatClicks + 1
                                            if (next < 3) {
                                                formatClicks = next
                                            } else {
                                                formatClicks = 0
                                                scope.launch {
                                                    SupabaseApi.formatAllData()
                                                    toast = "All Supabase data cleared."
                                                    refresh()
                                                }
                                            }
                                        },
                                        colors = ButtonDefaults.buttonColors(containerColor = PwColors.CriticalRed)
                                    ) {
                                        Text(
                                            when (formatClicks) {
                                                0 -> "Format / Clear All Data"
                                                1 -> "Confirm Reset (1/3)"
                                                else -> "Final Warning (2/3)"
                                            },
                                            color = Color.White,
                                            fontSize = 12.sp
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun DarkEmptyState(message: String, icon: ImageVector) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(10.dp))
            .background(PwColors.SurfaceDark)
            .border(1.dp, PwColors.BorderDark, RoundedCornerShape(10.dp))
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Icon(icon, contentDescription = null, tint = PwColors.MutedDark, modifier = Modifier.size(28.dp))
        Spacer(Modifier.height(8.dp))
        Text(message, color = PwColors.MutedDark, fontSize = 13.sp)
    }
}
