package com.powerwatch.app.data

import android.content.Context
import android.net.Uri
import com.powerwatch.app.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.net.URLEncoder
import java.time.Instant
import java.time.temporal.ChronoUnit

object SupabaseApi {
    private val client = OkHttpClient()
    private val baseUrl = BuildConfig.SUPABASE_URL
    private val anonKey = BuildConfig.SUPABASE_ANON_KEY
    private val jsonMedia = "application/json; charset=utf-8".toMediaType()

    private fun Request.Builder.supabaseHeaders(prefer: String? = null): Request.Builder {
        addHeader("apikey", anonKey)
        addHeader("Authorization", "Bearer $anonKey")
        addHeader("Content-Type", "application/json")
        if (prefer != null) addHeader("Prefer", prefer)
        return this
    }

    private fun enc(v: String): String = URLEncoder.encode(v, "UTF-8")

    // ------------------------------------------------------------------
    // Photo Upload to Supabase Storage
    // ------------------------------------------------------------------

    suspend fun uploadImageUri(
        context: Context,
        bucket: String,
        uri: Uri,
        prefix: String
    ): String? = withContext(Dispatchers.IO) {
        try {
            val bytes = context.contentResolver.openInputStream(uri)?.use { it.readBytes() }
                ?: return@withContext null
            val path = "$prefix-${System.currentTimeMillis()}.jpg"
            val req = Request.Builder()
                .url("$baseUrl/storage/v1/object/$bucket/$path")
                .addHeader("apikey", anonKey)
                .addHeader("Authorization", "Bearer $anonKey")
                .addHeader("Content-Type", "image/jpeg")
                .addHeader("x-upsert", "true")
                .post(bytes.toRequestBody("image/jpeg".toMediaType()))
                .build()
            client.newCall(req).execute().use { resp ->
                if (resp.isSuccessful) {
                    "$baseUrl/storage/v1/object/public/$bucket/$path"
                } else null
            }
        } catch (_: Exception) {
            null
        }
    }

    // ------------------------------------------------------------------
    // Citizens
    // ------------------------------------------------------------------

    suspend fun fetchAllCitizens(): List<CitizenProfile> = withContext(Dispatchers.IO) {
        val req = Request.Builder()
            .url("$baseUrl/rest/v1/citizen_profiles?select=*&order=points.desc")
            .supabaseHeaders()
            .get()
            .build()
        client.newCall(req).execute().use { resp ->
            if (!resp.isSuccessful) return@withContext emptyList()
            val arr = JSONArray(resp.body?.string() ?: "[]")
            (0 until arr.length()).map { parseCitizen(arr.getJSONObject(it)) }
        }
    }

    suspend fun fetchRewardTransactions(): List<RewardTransaction> = withContext(Dispatchers.IO) {
        val req = Request.Builder()
            .url("$baseUrl/rest/v1/reward_transactions?select=*&order=created_at.desc")
            .supabaseHeaders()
            .get()
            .build()
        client.newCall(req).execute().use { resp ->
            if (!resp.isSuccessful) return@withContext emptyList()
            val arr = JSONArray(resp.body?.string() ?: "[]")
            (0 until arr.length()).map {
                val o = arr.getJSONObject(it)
                RewardTransaction(
                    id = o.optString("id"),
                    userEmail = o.optString("user_email"),
                    userName = o.optString("user_name"),
                    action = o.optString("action"),
                    points = o.optInt("points", 0),
                    createdAt = o.optString("created_at")
                )
            }
        }
    }

    suspend fun fetchCitizenByEmail(email: String): CitizenProfile? = withContext(Dispatchers.IO) {
        val req = Request.Builder()
            .url("$baseUrl/rest/v1/citizen_profiles?email=eq.${enc(email.trim().lowercase())}&select=*")
            .supabaseHeaders()
            .get()
            .build()
        client.newCall(req).execute().use { resp ->
            if (!resp.isSuccessful) return@withContext null
            val arr = JSONArray(resp.body?.string() ?: "[]")
            if (arr.length() == 0) return@withContext null
            parseCitizen(arr.getJSONObject(0))
        }
    }

    suspend fun upsertCitizen(profile: CitizenProfile): Boolean = withContext(Dispatchers.IO) {
        val obj = JSONObject().apply {
            put("name", profile.name)
            put("email", profile.email.trim().lowercase())
            put("area", profile.area)
            put("location", profile.location)
            put("location_type", profile.locationType)
            put("points", profile.points)
            put("liked_complaint_ids", JSONArray(profile.likedComplaintIds))
            put("status", "active")
        }
        val req = Request.Builder()
            .url("$baseUrl/rest/v1/citizen_profiles?on_conflict=email")
            .supabaseHeaders("resolution=merge-duplicates")
            .post(obj.toString().toRequestBody(jsonMedia))
            .build()
        client.newCall(req).execute().use { it.isSuccessful }
    }

    private fun parseCitizen(o: JSONObject): CitizenProfile {
        val likedArr = o.optJSONArray("liked_complaint_ids") ?: JSONArray()
        val liked = (0 until likedArr.length()).map { likedArr.getString(it) }
        return CitizenProfile(
            name = o.optString("name"),
            email = o.optString("email"),
            area = o.optString("area"),
            location = o.optString("location"),
            locationType = o.optString("location_type", "city"),
            points = o.optInt("points", 0),
            likedComplaintIds = liked
        )
    }

    // ------------------------------------------------------------------
    // Departments
    // ------------------------------------------------------------------

    suspend fun fetchDeptAccounts(): List<DeptAccount> = withContext(Dispatchers.IO) {
        val req = Request.Builder()
            .url("$baseUrl/rest/v1/department_accounts?select=*&order=created_at.desc")
            .supabaseHeaders()
            .get()
            .build()
        client.newCall(req).execute().use { resp ->
            if (!resp.isSuccessful) return@withContext emptyList()
            val arr = JSONArray(resp.body?.string() ?: "[]")
            (0 until arr.length()).map { parseDept(arr.getJSONObject(it)) }
        }
    }

    suspend fun fetchDeptByEmail(email: String): DeptAccount? = withContext(Dispatchers.IO) {
        val req = Request.Builder()
            .url("$baseUrl/rest/v1/department_accounts?email=eq.${enc(email.trim().lowercase())}&select=*")
            .supabaseHeaders()
            .get()
            .build()
        client.newCall(req).execute().use { resp ->
            if (!resp.isSuccessful) return@withContext null
            val arr = JSONArray(resp.body?.string() ?: "[]")
            if (arr.length() == 0) return@withContext null
            parseDept(arr.getJSONObject(0))
        }
    }

    suspend fun registerDepartment(dept: DeptAccount): Boolean = withContext(Dispatchers.IO) {
        val obj = JSONObject().apply {
            put("full_name", dept.fullName)
            put("department_name", dept.departmentName)
            put("area", dept.area)
            put("zone", dept.zone)
            put("email", dept.email.trim().lowercase())
            put("password_hash", dept.passwordHash)
            put("certificate_name", dept.certificateName)
            put("certificate_url", dept.certificateUrl ?: JSONObject.NULL)
            put("status", "pending")
            put("warnings_count", 0)
        }
        val req = Request.Builder()
            .url("$baseUrl/rest/v1/department_accounts?on_conflict=email")
            .supabaseHeaders("resolution=merge-duplicates")
            .post(obj.toString().toRequestBody(jsonMedia))
            .build()
        client.newCall(req).execute().use { it.isSuccessful }
    }

    suspend fun updateDeptStatus(email: String, status: String): Boolean = withContext(Dispatchers.IO) {
        val obj = JSONObject().apply { put("status", status) }
        val req = Request.Builder()
            .url("$baseUrl/rest/v1/department_accounts?email=eq.${enc(email.trim().lowercase())}")
            .supabaseHeaders()
            .patch(obj.toString().toRequestBody(jsonMedia))
            .build()
        client.newCall(req).execute().use { it.isSuccessful }
    }

    private fun parseDept(o: JSONObject): DeptAccount = DeptAccount(
        id = o.optString("id"),
        fullName = o.optString("full_name"),
        departmentName = o.optString("department_name"),
        area = o.optString("area"),
        zone = o.optString("zone"),
        email = o.optString("email"),
        passwordHash = o.optString("password_hash"),
        certificateName = o.optString("certificate_name"),
        certificateUrl = if (o.isNull("certificate_url")) null else o.optString("certificate_url"),
        status = o.optString("status", "pending"),
        warningsCount = o.optInt("warnings_count", 0)
    )

    // ------------------------------------------------------------------
    // Complaints
    // ------------------------------------------------------------------

    suspend fun fetchAllComplaints(): List<Complaint> = withContext(Dispatchers.IO) {
        val req = Request.Builder()
            .url("$baseUrl/rest/v1/complaints?select=*&order=created_at.desc")
            .supabaseHeaders()
            .get()
            .build()
        client.newCall(req).execute().use { resp ->
            if (!resp.isSuccessful) return@withContext emptyList()
            val arr = JSONArray(resp.body?.string() ?: "[]")
            val list = (0 until arr.length()).map { parseComplaint(arr.getJSONObject(it)) }
            val now = Instant.now()
            list.map { c ->
                val breached = try {
                    c.status != "resolved" && c.status != "escalated" &&
                        Instant.parse(c.slaDeadline).isBefore(now)
                } catch (_: Exception) {
                    false
                }
                if (breached) {
                    updateComplaintStatusOnly(c.id, "escalated")
                    c.copy(status = "escalated")
                } else c
            }
        }
    }

    private fun updateComplaintStatusOnly(id: String, status: String) {
        val obj = JSONObject().apply { put("status", status) }
        val req = Request.Builder()
            .url("$baseUrl/rest/v1/complaints?id=eq.${enc(id)}")
            .supabaseHeaders()
            .patch(obj.toString().toRequestBody(jsonMedia))
            .build()
        client.newCall(req).execute().close()
    }

    suspend fun submitComplaint(
        title: String,
        description: String,
        category: String,
        severity: String,
        locationType: String,
        area: String,
        location: String,
        reporterName: String,
        reporterEmail: String,
        photoUrl: String?
    ): String? = withContext(Dispatchers.IO) {
        val depts = fetchDeptAccounts()
        val officer = depts.firstOrNull {
            it.status == "approved" && it.area.equals(area, ignoreCase = true)
        }

        val hours = when {
            severity == "minor" -> 48L
            locationType == "city" && severity == "critical" -> 6L
            locationType == "city" -> 12L
            severity == "critical" -> 12L
            else -> 24L
        }
        val id = "PW-${(1000..9999).random()}"
        val deadline = Instant.now().plus(hours, ChronoUnit.HOURS).toString()

        val obj = JSONObject().apply {
            put("id", id)
            put("title", title)
            put("description", description)
            put("category", category)
            put("severity", severity)
            put("status", "pending")
            put("location_type", locationType)
            put("area", area)
            put("location", location)
            put("reporter_name", reporterName)
            put("reporter_email", reporterEmail.lowercase())
            put("assigned_dept_name", officer?.departmentName ?: "Unassigned (Pending Area Officer)")
            put("assigned_officer_name", officer?.fullName ?: "Unassigned")
            put("assigned_officer_email", officer?.email ?: "")
            put("affected_count", 1)
            put("sla_deadline", deadline)
            put("photo_url", photoUrl ?: JSONObject.NULL)
        }

        val req = Request.Builder()
            .url("$baseUrl/rest/v1/complaints")
            .supabaseHeaders()
            .post(obj.toString().toRequestBody(jsonMedia))
            .build()
        client.newCall(req).execute().use { if (it.isSuccessful) id else null }
    }

    suspend fun toggleAffected(complaint: Complaint, citizen: CitizenProfile): CitizenProfile? =
        withContext(Dispatchers.IO) {
            val alreadyLiked = citizen.likedComplaintIds.contains(complaint.id)
            val newCount = if (alreadyLiked) maxOf(1, complaint.affectedCount - 1) else complaint.affectedCount + 1
            val nextLiked = if (alreadyLiked) {
                citizen.likedComplaintIds.filter { it != complaint.id }
            } else {
                citizen.likedComplaintIds + complaint.id
            }

            val patch = JSONObject().apply { put("affected_count", newCount) }
            val req = Request.Builder()
                .url("$baseUrl/rest/v1/complaints?id=eq.${enc(complaint.id)}")
                .supabaseHeaders()
                .patch(patch.toString().toRequestBody(jsonMedia))
                .build()
            client.newCall(req).execute().close()

            val updatedCitizen = citizen.copy(likedComplaintIds = nextLiked)
            upsertCitizen(updatedCitizen)
            updatedCitizen
        }

    suspend fun updateComplaintStatus(
        complaint: Complaint,
        newStatus: String,
        resolutionPhotoUrl: String?
    ): Boolean = withContext(Dispatchers.IO) {
        val obj = JSONObject().apply {
            put("status", newStatus)
            if (resolutionPhotoUrl != null) put("resolution_photo_url", resolutionPhotoUrl)
            put("updated_at", Instant.now().toString())
        }
        val req = Request.Builder()
            .url("$baseUrl/rest/v1/complaints?id=eq.${enc(complaint.id)}")
            .supabaseHeaders()
            .patch(obj.toString().toRequestBody(jsonMedia))
            .build()
        val ok = client.newCall(req).execute().use { it.isSuccessful }

        // Reward points ONLY after resolved
        if (ok && newStatus == "resolved" && complaint.status != "resolved") {
            val reporter = fetchCitizenByEmail(complaint.reporterEmail)
            if (reporter != null) {
                upsertCitizen(reporter.copy(points = reporter.points + 25))
                logReward(reporter.email, reporter.name, "Complaint resolved (#${complaint.id})", 25)
            }
            val allCitizens = fetchAllCitizens()
            allCitizens.forEach { cit ->
                if (!cit.email.equals(complaint.reporterEmail, ignoreCase = true) &&
                    cit.likedComplaintIds.contains(complaint.id)
                ) {
                    upsertCitizen(cit.copy(points = cit.points + 5))
                    logReward(cit.email, cit.name, "Area outage resolved (#${complaint.id})", 5)
                }
            }
        }
        ok
    }

    private fun logReward(email: String, name: String, action: String, points: Int) {
        val obj = JSONObject().apply {
            put("id", "TX-${System.currentTimeMillis()}-${(100..999).random()}")
            put("user_email", email)
            put("user_name", name)
            put("action", action)
            put("points", points)
        }
        val req = Request.Builder()
            .url("$baseUrl/rest/v1/reward_transactions")
            .supabaseHeaders()
            .post(obj.toString().toRequestBody(jsonMedia))
            .build()
        client.newCall(req).execute().close()
    }

    private fun parseComplaint(o: JSONObject): Complaint = Complaint(
        id = o.optString("id"),
        title = o.optString("title"),
        description = o.optString("description"),
        category = o.optString("category"),
        severity = o.optString("severity", "moderate"),
        status = o.optString("status", "pending"),
        locationType = o.optString("location_type", "city"),
        area = o.optString("area"),
        location = o.optString("location"),
        reporterName = o.optString("reporter_name"),
        reporterEmail = o.optString("reporter_email"),
        assignedDeptName = o.optString("assigned_dept_name"),
        assignedOfficerName = o.optString("assigned_officer_name"),
        assignedOfficerEmail = o.optString("assigned_officer_email"),
        affectedCount = o.optInt("affected_count", 1),
        slaDeadline = o.optString("sla_deadline"),
        photoUrl = if (o.isNull("photo_url")) null else o.optString("photo_url"),
        resolutionPhotoUrl = if (o.isNull("resolution_photo_url")) null else o.optString("resolution_photo_url"),
        createdAt = o.optString("created_at")
    )

    // ------------------------------------------------------------------
    // Admin Warnings & Format
    // ------------------------------------------------------------------

    suspend fun fetchWarningsForOfficer(email: String, area: String): List<WarningNotice> =
        withContext(Dispatchers.IO) {
            val req = Request.Builder()
                .url("$baseUrl/rest/v1/officer_warnings?select=*&order=created_at.desc")
                .supabaseHeaders()
                .get()
                .build()
            client.newCall(req).execute().use { resp ->
                if (!resp.isSuccessful) return@withContext emptyList()
                val arr = JSONArray(resp.body?.string() ?: "[]")
                (0 until arr.length()).map {
                    val o = arr.getJSONObject(it)
                    WarningNotice(
                        id = o.optString("id"),
                        complaintId = o.optString("complaint_id"),
                        complaintTitle = o.optString("complaint_title"),
                        area = o.optString("area"),
                        officerEmail = o.optString("officer_email"),
                        officerName = o.optString("officer_name"),
                        departmentName = o.optString("department_name"),
                        message = o.optString("message"),
                        read = o.optBoolean("read", false),
                        createdAt = o.optString("created_at")
                    )
                }.filter {
                    it.officerEmail.equals(email, ignoreCase = true) ||
                        it.area.equals(area, ignoreCase = true)
                }
            }
        }

    suspend fun sendOfficerWarning(complaint: Complaint, message: String): Boolean =
        withContext(Dispatchers.IO) {
            val obj = JSONObject().apply {
                put("id", "WARN-${System.currentTimeMillis()}")
                put("complaint_id", complaint.id)
                put("complaint_title", complaint.title)
                put("area", complaint.area)
                put("officer_email", complaint.assignedOfficerEmail.ifBlank { "unassigned" })
                put("officer_name", complaint.assignedOfficerName.ifBlank { "Area Officer" })
                put("department_name", complaint.assignedDeptName.ifBlank { "Department" })
                put("message", message)
                put("read", false)
            }
            val req = Request.Builder()
                .url("$baseUrl/rest/v1/officer_warnings")
                .supabaseHeaders()
                .post(obj.toString().toRequestBody(jsonMedia))
                .build()
            client.newCall(req).execute().use { it.isSuccessful }
        }

    suspend fun markWarningRead(warningId: String) = withContext(Dispatchers.IO) {
        val obj = JSONObject().apply { put("read", true) }
        val req = Request.Builder()
            .url("$baseUrl/rest/v1/officer_warnings?id=eq.${enc(warningId)}")
            .supabaseHeaders()
            .patch(obj.toString().toRequestBody(jsonMedia))
            .build()
        client.newCall(req).execute().close()
    }

    suspend fun formatAllData(): Boolean = withContext(Dispatchers.IO) {
        listOf(
            "officer_warnings?id=neq.",
            "reward_transactions?id=neq.",
            "complaints?id=neq.",
            "department_accounts?email=neq.",
            "citizen_profiles?email=neq."
        ).forEach { endpoint ->
            val req = Request.Builder()
                .url("$baseUrl/rest/v1/$endpoint")
                .supabaseHeaders()
                .delete()
                .build()
            client.newCall(req).execute().close()
        }
        true
    }
}
