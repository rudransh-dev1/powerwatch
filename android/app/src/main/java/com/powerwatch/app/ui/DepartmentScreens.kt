package com.powerwatch.app.ui

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.powerwatch.app.data.*
import kotlinx.coroutines.launch

@Composable
fun DeptAuthScreen(
    onBack: () -> Unit,
    onSignedIn: (DeptAccount) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var isRegister by remember { mutableStateOf(false) }

    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var fullName by remember { mutableStateOf("") }
    var board by remember { mutableStateOf(UTILITY_BOARDS.first()) }
    var area by remember { mutableStateOf(SERVICE_AREAS.first()) }
    var zone by remember { mutableStateOf("") }
    var certUri by remember { mutableStateOf<Uri?>(null) }

    var pendingNotice by remember { mutableStateOf<String?>(null) }
    var error by remember { mutableStateOf<String?>(null) }
    var loading by remember { mutableStateOf(false) }

    val picker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) {
        certUri = it
    }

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
        Text("GridResponse", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = PwColors.TextLight)
        Text("Department Operations Portal (No OTP)", fontSize = 13.sp, color = PwColors.MutedLight)
        Spacer(Modifier.height(14.dp))

        if (pendingNotice != null) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(10.dp))
                    .background(PwColors.SurfaceLight)
                    .border(1.dp, PwColors.BorderLight, RoundedCornerShape(10.dp))
                    .padding(16.dp)
            ) {
                Text("Pending Admin Approval", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = PwColors.AccentLight)
                Spacer(Modifier.height(6.dp))
                Text(pendingNotice!!, fontSize = 13.sp, color = PwColors.MutedLight)
                Spacer(Modifier.height(12.dp))
                Button(
                    onClick = { pendingNotice = null; isRegister = false },
                    colors = ButtonDefaults.buttonColors(containerColor = PwColors.TextLight)
                ) { Text("Back to Sign In") }
            }
            return
        }

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(8.dp))
                .background(PwColors.SurfaceLight)
                .border(1.dp, PwColors.BorderLight, RoundedCornerShape(8.dp))
                .padding(4.dp)
        ) {
            listOf(false to "Sign In", true to "Verify & Register").forEach { (tabVal, label) ->
                Button(
                    onClick = { isRegister = tabVal; error = null },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (isRegister == tabVal) PwColors.TextLight else Color.Transparent,
                        contentColor = if (isRegister == tabVal) Color.White else PwColors.MutedLight
                    ),
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(6.dp),
                    elevation = null
                ) { Text(label, fontSize = 13.sp, fontWeight = FontWeight.SemiBold) }
            }
        }
        Spacer(Modifier.height(12.dp))

        if (error != null) {
            Text(error!!, color = PwColors.CriticalRed, fontSize = 12.sp)
            Spacer(Modifier.height(8.dp))
        }

        LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            if (isRegister) {
                item {
                    OutlinedTextField(
                        value = fullName,
                        onValueChange = { fullName = it },
                        label = { Text("Officer Name") },
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                item { DropdownSelector("Utility / Board", board, UTILITY_BOARDS) { board = it } }
                item { DropdownSelector("Service Area", area, SERVICE_AREAS) { area = it } }
                item {
                    OutlinedTextField(
                        value = zone,
                        onValueChange = { zone = it },
                        label = { Text("Zone / Division") },
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                item {
                    OutlinedButton(
                        onClick = { picker.launch("image/*") },
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(if (certUri != null) "ID Certificate Selected" else "Upload Photo ID / Certificate *")
                    }
                }
            }
            item {
                OutlinedTextField(
                    value = email,
                    onValueChange = { email = it },
                    label = { Text("Official Email") },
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
                        loading = true
                        scope.launch {
                            if (isRegister) {
                                if (certUri == null) {
                                    error = "Please upload your ID / Certificate photo."
                                    loading = false
                                    return@launch
                                }
                                val certUrl = SupabaseApi.uploadImageUri(
                                    context, "dept-certificates", certUri!!, "dept"
                                )
                                val req = DeptAccount(
                                    fullName = fullName.trim().ifBlank { "Officer" },
                                    departmentName = board,
                                    area = area,
                                    zone = zone.trim().ifBlank { area },
                                    email = email.trim().lowercase(),
                                    passwordHash = password,
                                    certificateName = "id_certificate.jpg",
                                    certificateUrl = certUrl,
                                    status = "pending"
                                )
                                SupabaseApi.registerDepartment(req)
                                pendingNotice = "Submitted for $board ($area). Wait for VidyutSuchi HQ Admin approval."
                            } else {
                                val acc = SupabaseApi.fetchDeptByEmail(email)
                                if (acc == null) {
                                    error = "Account not found. Please register first."
                                } else if (acc.passwordHash.isNotBlank() && acc.passwordHash != password) {
                                    error = "Incorrect password."
                                } else if (acc.status == "pending") {
                                    pendingNotice = "Your account for ${acc.departmentName} (${acc.area}) is still Pending Admin Approval."
                                } else if (acc.status == "rejected") {
                                    error = "Your verification was rejected by Admin."
                                } else {
                                    onSignedIn(acc)
                                }
                            }
                            loading = false
                        }
                    },
                    enabled = !loading,
                    colors = ButtonDefaults.buttonColors(containerColor = PwColors.TextLight),
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(8.dp)
                ) {
                    Text(if (loading) "Please wait..." else if (isRegister) "Submit for Admin Approval" else "Sign In")
                }
            }
        }
    }
}

@Composable
fun DeptDashboardScreen(
    dept: DeptAccount,
    onSignOut: () -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var navTab by remember { mutableStateOf(0) } // 0 Operations, 1 Analytics
    var complaints by remember { mutableStateOf<List<Complaint>>(emptyList()) }
    var warnings by remember { mutableStateOf<List<WarningNotice>>(emptyList()) }
    var showHistory by remember { mutableStateOf(false) }
    var selectedComplaint by remember { mutableStateOf<Complaint?>(null) }

    var newStatus by remember { mutableStateOf("in_progress") }
    var messageToCitizen by remember { mutableStateOf("") }
    var resPhotoUri by remember { mutableStateOf<Uri?>(null) }
    var saving by remember { mutableStateOf(false) }

    val picker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) {
        resPhotoUri = it
    }

    fun refresh() {
        scope.launch {
            complaints = SupabaseApi.fetchAllComplaints().filter {
                it.area.equals(dept.area, ignoreCase = true) ||
                    it.assignedOfficerEmail.equals(dept.email, ignoreCase = true)
            }
            warnings = SupabaseApi.fetchWarningsForOfficer(dept.email, dept.area).filter { !it.read }
        }
    }

    LaunchedEffect(Unit) { refresh() }

    if (selectedComplaint != null) {
        val c = selectedComplaint!!
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(PwColors.BgLight)
                .statusBarsPadding()
                .navigationBarsPadding()
                .padding(16.dp)
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = { selectedComplaint = null }) {
                    Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = "Back", tint = PwColors.TextLight)
                }
                MonoId(c.id)
                Spacer(Modifier.width(10.dp))
                SlaBadge(c.slaDeadline, c.status)
            }
            Text(c.title, fontSize = 18.sp, fontWeight = FontWeight.Bold, color = PwColors.TextLight)
            Text("${c.area} — ${c.location} • Reporter: ${c.reporterName}", fontSize = 12.sp, color = PwColors.MutedLight)
            Spacer(Modifier.height(14.dp))

            DropdownSelector("Update Status", newStatus, listOf("pending", "acknowledged", "in_progress", "resolved")) {
                newStatus = it
            }
            Spacer(Modifier.height(10.dp))
            OutlinedTextField(
                value = messageToCitizen,
                onValueChange = { messageToCitizen = it },
                label = { Text("Message to Citizen (Optional)") },
                modifier = Modifier.fillMaxWidth(),
                minLines = 2
            )
            Spacer(Modifier.height(10.dp))
            OutlinedButton(
                onClick = { picker.launch("image/*") },
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(if (resPhotoUri != null) "Resolution Proof Selected" else "Upload Resolution Proof Photo")
            }
            Spacer(Modifier.height(14.dp))
            Button(
                onClick = {
                    saving = true
                    scope.launch {
                        val url = resPhotoUri?.let {
                            SupabaseApi.uploadImageUri(context, "outage-photos", it, "${c.id}-res")
                        }
                        SupabaseApi.updateComplaintStatus(c, newStatus, url)
                        saving = false
                        resPhotoUri = null
                        messageToCitizen = ""
                        selectedComplaint = null
                        refresh()
                    }
                },
                enabled = !saving,
                colors = ButtonDefaults.buttonColors(containerColor = PwColors.TextLight),
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(8.dp)
            ) {
                Text(if (saving) "Saving..." else "Save Status & Notify Citizen")
            }
        }
        return
    }

    val displayed = complaints.filter {
        if (showHistory) it.status == "resolved" else it.status != "resolved"
    }

    Scaffold(
        containerColor = PwColors.BgLight,
        bottomBar = {
            NavigationBar(containerColor = PwColors.SurfaceLight) {
                listOf(
                    Triple(0, "Operations", Icons.Outlined.Assignment),
                    Triple(1, "Analytics", Icons.Outlined.BarChart)
                ).forEach { (idx, label, icon) ->
                    NavigationBarItem(
                        selected = navTab == idx,
                        onClick = { navTab = idx },
                        icon = { Icon(icon, contentDescription = label) },
                        label = { Text(label, fontSize = 11.sp) },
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
                    Text("${dept.departmentName} — ${dept.area}", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = PwColors.TextLight)
                    Text("Officer: ${dept.fullName}", fontSize = 12.sp, color = PwColors.MutedLight)
                }
                Row {
                    IconButton(onClick = { refresh() }) {
                        Icon(Icons.Outlined.Refresh, contentDescription = "Refresh", tint = PwColors.MutedLight)
                    }
                    TextButton(onClick = onSignOut) { Text("Logout", color = PwColors.CriticalRed, fontSize = 12.sp) }
                }
            }

            if (navTab == 1) {
                Spacer(Modifier.height(12.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    KpiTile("Total", "${complaints.size}", Icons.Outlined.Description, Modifier.weight(1f))
                    KpiTile("Resolved", "${complaints.count { it.status == "resolved" }}", Icons.Outlined.CheckCircle, Modifier.weight(1f))
                }
                Spacer(Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    KpiTile("Pending", "${complaints.count { it.status == "pending" }}", Icons.Outlined.Schedule, Modifier.weight(1f))
                    KpiTile("Escalated", "${complaints.count { it.status == "escalated" }}", Icons.Outlined.Warning, Modifier.weight(1f))
                }
                return@Column
            }

            warnings.forEach { w ->
                Spacer(Modifier.height(8.dp))
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(8.dp))
                        .background(PwColors.CriticalRed.copy(alpha = 0.08f))
                        .border(1.dp, PwColors.CriticalRed.copy(alpha = 0.3f), RoundedCornerShape(8.dp))
                        .padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(modifier = Modifier.weight(1f), verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Outlined.Warning, contentDescription = null, tint = PwColors.CriticalRed)
                        Spacer(Modifier.width(8.dp))
                        Column {
                            Text("HQ WARNING (#${w.complaintId})", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = PwColors.CriticalRed)
                            Text(w.message, fontSize = 12.sp, color = PwColors.TextLight)
                        }
                    }
                    TextButton(onClick = {
                        scope.launch {
                            SupabaseApi.markWarningRead(w.id)
                            refresh()
                        }
                    }) { Text("Ack", fontSize = 11.sp) }
                }
            }

            Spacer(Modifier.height(10.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                KpiTile("Pending", "${complaints.count { it.status == "pending" }}", Icons.Outlined.Schedule, Modifier.weight(1f))
                KpiTile("Resolved", "${complaints.count { it.status == "resolved" }}", Icons.Outlined.CheckCircle, Modifier.weight(1f))
            }

            Spacer(Modifier.height(10.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(
                    onClick = { showHistory = false },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (!showHistory) PwColors.TextLight else PwColors.SurfaceLight,
                        contentColor = if (!showHistory) Color.White else PwColors.TextLight
                    )
                ) { Text("Active (${complaints.count { it.status != "resolved" }})", fontSize = 12.sp) }
                Button(
                    onClick = { showHistory = true },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (showHistory) PwColors.TextLight else PwColors.SurfaceLight,
                        contentColor = if (showHistory) Color.White else PwColors.TextLight
                    )
                ) { Text("Resolved (${complaints.count { it.status == "resolved" }})", fontSize = 12.sp) }
            }

            Spacer(Modifier.height(12.dp))
            LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                if (displayed.isEmpty()) {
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
                            Icon(Icons.Outlined.Inbox, contentDescription = null, tint = PwColors.MutedLight, modifier = Modifier.size(26.dp))
                            Spacer(Modifier.height(6.dp))
                            Text("No complaints in this view", fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = PwColors.TextLight)
                            Text("New reports for ${dept.area} will appear here automatically.", fontSize = 11.sp, color = PwColors.MutedLight)
                        }
                    }
                } else {
                    items(displayed) { c ->
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(10.dp))
                                .background(PwColors.SurfaceLight)
                                .border(1.dp, PwColors.BorderLight, RoundedCornerShape(10.dp))
                                .clickable {
                                    newStatus = c.status
                                    selectedComplaint = c
                                }
                                .padding(14.dp)
                        ) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                MonoId(c.id)
                                StatusPill(c.status)
                            }
                            Spacer(Modifier.height(4.dp))
                            Text(c.title, fontSize = 14.sp, fontWeight = FontWeight.SemiBold, color = PwColors.TextLight)
                            Text("${c.location} • Affected: ${c.affectedCount}", fontSize = 12.sp, color = PwColors.MutedLight)
                            Spacer(Modifier.height(4.dp))
                            SlaBadge(c.slaDeadline, c.status)
                        }
                    }
                }
            }
        }
    }
}
