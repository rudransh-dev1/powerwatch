package com.powerwatch.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.KeyboardArrowDown
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import java.time.Duration
import java.time.Instant

object PwColors {
    val BgLight = Color(0xFFF8F9FA)
    val SurfaceLight = Color(0xFFFFFFFF)
    val BorderLight = Color(0xFFE2E5E9)
    val TextLight = Color(0xFF111827)
    val MutedLight = Color(0xFF525866)
    val AccentLight = Color(0xFFD97706)

    val BgDark = Color(0xFF0B0D10)
    val SurfaceDark = Color(0xFF14171C)
    val BorderDark = Color(0xFF242933)
    val TextDark = Color(0xFFF3F4F6)
    val MutedDark = Color(0xFF8B949E)
    val AccentDark = Color(0xFFF59E0B)

    val CriticalRed = Color(0xFFDC2626)
    val ResolvedGreen = Color(0xFF059669)
}

@Composable
fun StatusPill(status: String) {
    val (color, label) = when (status) {
        "resolved" -> PwColors.ResolvedGreen to "Resolved"
        "escalated" -> PwColors.CriticalRed to "Escalated"
        "in_progress" -> PwColors.AccentLight to "In Progress"
        "acknowledged" -> PwColors.AccentLight to "Acknowledged"
        else -> PwColors.AccentLight to "Pending"
    }
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .clip(RoundedCornerShape(50))
            .background(color.copy(alpha = 0.12f))
            .padding(horizontal = 8.dp, vertical = 3.dp)
    ) {
        Box(
            modifier = Modifier
                .size(6.dp)
                .clip(CircleShape)
                .background(color)
        )
        Spacer(Modifier.width(5.dp))
        Text(text = label, color = color, fontSize = 11.sp, fontWeight = FontWeight.Medium)
    }
}

@Composable
fun SlaBadge(slaDeadline: String, status: String) {
    if (status == "resolved") {
        StatusPill("resolved")
        return
    }
    val text = try {
        val diff = Duration.between(Instant.now(), Instant.parse(slaDeadline))
        val mins = diff.toMinutes()
        if (mins <= 0) "SLA Breached (${-mins / 60}h overdue)"
        else "${mins / 60}h ${mins % 60}m left"
    } catch (_: Exception) {
        "SLA Active"
    }
    val isOverdue = text.startsWith("SLA Breached")
    val color = if (isOverdue) PwColors.CriticalRed else PwColors.AccentLight
    Text(
        text = text,
        fontFamily = FontFamily.Monospace,
        fontSize = 11.sp,
        fontWeight = FontWeight.SemiBold,
        color = color
    )
}

@Composable
fun KpiTile(
    label: String,
    value: String,
    icon: ImageVector,
    modifier: Modifier = Modifier,
    dark: Boolean = false
) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(10.dp))
            .background(if (dark) PwColors.SurfaceDark else PwColors.SurfaceLight)
            .border(1.dp, if (dark) PwColors.BorderDark else PwColors.BorderLight, RoundedCornerShape(10.dp))
            .padding(14.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(label, fontSize = 11.sp, color = if (dark) PwColors.MutedDark else PwColors.MutedLight)
            Icon(
                icon,
                contentDescription = null,
                tint = if (dark) PwColors.MutedDark else PwColors.MutedLight,
                modifier = Modifier.size(15.dp)
            )
        }
        Spacer(Modifier.height(6.dp))
        Text(
            value,
            fontFamily = FontFamily.Monospace,
            fontSize = 20.sp,
            fontWeight = FontWeight.Bold,
            color = if (dark) PwColors.TextDark else PwColors.TextLight
        )
    }
}

@Composable
fun DropdownSelector(
    label: String,
    selected: String,
    options: List<String>,
    dark: Boolean = false,
    onSelect: (String) -> Unit
) {
    var expanded by remember { mutableStateOf(false) }
    Column(modifier = Modifier.fillMaxWidth()) {
        Text(
            label,
            fontSize = 12.sp,
            fontWeight = FontWeight.Medium,
            color = if (dark) PwColors.MutedDark else PwColors.TextLight
        )
        Spacer(Modifier.height(4.dp))
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(8.dp))
                .background(if (dark) PwColors.SurfaceDark else PwColors.SurfaceLight)
                .border(1.dp, if (dark) PwColors.BorderDark else PwColors.BorderLight, RoundedCornerShape(8.dp))
                .clickable { expanded = true }
                .padding(horizontal = 12.dp, vertical = 12.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(selected, fontSize = 14.sp, color = if (dark) PwColors.TextDark else PwColors.TextLight)
                Icon(
                    Icons.Outlined.KeyboardArrowDown,
                    contentDescription = "Select",
                    tint = if (dark) PwColors.MutedDark else PwColors.MutedLight,
                    modifier = Modifier.size(18.dp)
                )
            }
            DropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
                options.forEach { opt ->
                    DropdownMenuItem(
                        text = { Text(opt, fontSize = 14.sp) },
                        onClick = {
                            onSelect(opt)
                            expanded = false
                        }
                    )
                }
            }
        }
    }
}

@Composable
fun MonoId(id: String, color: Color = PwColors.AccentLight) {
    Text(
        text = "#$id",
        fontFamily = FontFamily.Monospace,
        fontSize = 12.sp,
        fontWeight = FontWeight.Bold,
        color = color
    )
}
