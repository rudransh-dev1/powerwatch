package com.powerwatch.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowForward
import androidx.compose.material.icons.outlined.Bolt
import androidx.compose.material.icons.outlined.Business
import androidx.compose.material.icons.outlined.People
import androidx.compose.material.icons.outlined.Security
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable
fun HomeScreen(
    onOpenCitizen: () -> Unit,
    onOpenDept: () -> Unit,
    onOpenAdmin: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(PwColors.BgDark)
            .statusBarsPadding()
            .navigationBarsPadding()
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Spacer(Modifier.height(6.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                modifier = Modifier
                    .size(42.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(PwColors.AccentDark),
                contentAlignment = Alignment.Center
            ) {
                Icon(Icons.Outlined.Bolt, contentDescription = null, tint = PwColors.BgDark)
            }
            Spacer(Modifier.width(12.dp))
            Column {
                Text("VidyutSuchi", color = PwColors.TextDark, fontSize = 22.sp, fontWeight = FontWeight.ExtraBold)
                Text("Civic Utility Accountability Platform", color = PwColors.MutedDark, fontSize = 12.sp)
            }
        }

        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .clip(RoundedCornerShape(50))
                .background(PwColors.SurfaceDark)
                .border(1.dp, PwColors.BorderDark, RoundedCornerShape(50))
                .padding(horizontal = 12.dp, vertical = 6.dp)
        ) {
            Box(modifier = Modifier.size(6.dp).clip(CircleShape).background(PwColors.AccentDark))
            Spacer(Modifier.width(8.dp))
            Text("Report Outages. Get Them Fixed. Fast.", color = PwColors.TextDark, fontSize = 12.sp, fontWeight = FontWeight.Medium)
        }

        Text("Select Portal", color = PwColors.MutedDark, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)

        PortalCard(
            title = "NagrikConnect",
            subtitle = "Citizen Portal",
            desc = "Report outages by area with photo proof, confirm neighbor reports, and earn bill-deductible rewards after resolution.",
            icon = Icons.Outlined.People,
            onClick = onOpenCitizen
        )

        PortalCard(
            title = "GridResponse",
            subtitle = "Electricity Department",
            desc = "Manage area-routed complaints, upload repair proof photos, and receive HQ SLA notices.",
            icon = Icons.Outlined.Business,
            onClick = onOpenDept
        )

        PortalCard(
            title = "VidyutSuchi HQ",
            subtitle = "Higher Authority Admin",
            desc = "Approve department ID certificates, inspect SLA-breached cases, and send official warnings.",
            icon = Icons.Outlined.Security,
            onClick = onOpenAdmin
        )

        // Enforced SLA Deadlines card
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp))
                .background(PwColors.SurfaceDark)
                .border(1.dp, PwColors.BorderDark, RoundedCornerShape(12.dp))
                .padding(16.dp)
        ) {
            Text("Enforced SLA Deadlines", color = PwColors.TextDark, fontSize = 14.sp, fontWeight = FontWeight.Bold)
            Text("Auto-escalates to VidyutSuchi HQ if breached", color = PwColors.MutedDark, fontSize = 11.sp)
            Spacer(Modifier.height(10.dp))
            listOf(
                Triple("City • Critical", "6 hours", PwColors.CriticalRed),
                Triple("City • Moderate", "12 hours", PwColors.AccentDark),
                Triple("Village • Critical", "12 hours", PwColors.CriticalRed),
                Triple("Village • Moderate", "24 hours", PwColors.AccentDark),
                Triple("Any • Minor", "48 hours", PwColors.ResolvedGreen)
            ).forEach { (label, hrs, color) ->
                Row(
                    modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(modifier = Modifier.size(6.dp).clip(CircleShape).background(color))
                        Spacer(Modifier.width(8.dp))
                        Text(label, color = PwColors.TextDark, fontSize = 12.sp)
                    }
                    Text(hrs, fontFamily = FontFamily.Monospace, color = PwColors.MutedDark, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                }
            }
        }
    }
}

@Composable
private fun PortalCard(
    title: String,
    subtitle: String,
    desc: String,
    icon: ImageVector,
    onClick: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(PwColors.SurfaceDark)
            .border(1.dp, PwColors.BorderDark, RoundedCornerShape(12.dp))
            .clickable { onClick() }
            .padding(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .size(34.dp)
                        .clip(RoundedCornerShape(8.dp))
                        .background(PwColors.BgDark)
                        .border(1.dp, PwColors.BorderDark, RoundedCornerShape(8.dp)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(icon, contentDescription = null, tint = PwColors.AccentDark, modifier = Modifier.size(18.dp))
                }
                Spacer(Modifier.width(10.dp))
                Column {
                    Text(title, color = PwColors.TextDark, fontSize = 16.sp, fontWeight = FontWeight.Bold)
                    Text(subtitle, color = PwColors.MutedDark, fontSize = 11.sp)
                }
            }
            Icon(Icons.AutoMirrored.Outlined.ArrowForward, contentDescription = null, tint = PwColors.AccentDark, modifier = Modifier.size(18.dp))
        }
        Spacer(Modifier.height(10.dp))
        Text(desc, color = PwColors.MutedDark, fontSize = 12.sp, lineHeight = 17.sp)
    }
}
