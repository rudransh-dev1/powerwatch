package com.powerwatch.app.data

val SERVICE_AREAS = listOf(
    "Bangalore",
    "Mysore",
    "Hubli-Dharwad",
    "Mangalore",
    "Gulbarga",
    "Noida",
    "Pune",
    "Mumbai",
    "Delhi",
    "Chennai",
    "Hyderabad"
)

val AREA_PLACES: Map<String, List<String>> = mapOf(
    "Bangalore" to listOf("JP Nagar", "Indiranagar", "Koramangala", "Whitefield", "Jayanagar", "Yelahanka", "Electronic City", "Malleshwaram", "Other"),
    "Mysore" to listOf("Vijayanagar", "Gokulam", "Kuvempunagar", "Saraswathipuram", "Hebbal", "Nazarbad", "Jayalakshmipuram", "Chamundi Hill", "Other"),
    "Hubli-Dharwad" to listOf("Vidyanagar", "Keshwapur", "Sattur", "Gokul Road", "Navanagar", "Other"),
    "Mangalore" to listOf("Kadri", "Bejai", "Kankanady", "Surathkal", "Derebail", "Other"),
    "Gulbarga" to listOf("Sedam Road", "Super Market", "Jewargi Colony", "Shahabad Road", "Other"),
    "Noida" to listOf("Sector 15", "Sector 18", "Sector 62", "Sector 137", "Greater Noida West", "Other"),
    "Pune" to listOf("Kothrud", "Hinjewadi", "Viman Nagar", "Baner", "Shivajinagar", "Other"),
    "Mumbai" to listOf("Andheri", "Bandra", "Dadar", "Powai", "Thane", "Other"),
    "Delhi" to listOf("Dwarka", "Rohini", "Saket", "Lajpat Nagar", "Karol Bagh", "Other"),
    "Chennai" to listOf("Anna Nagar", "T. Nagar", "Velachery", "Adyar", "Tambaram", "Other"),
    "Hyderabad" to listOf("Madhapur", "Gachibowli", "Banjara Hills", "Kukatpally", "Secunderabad", "Other")
)

val UTILITY_BOARDS = listOf(
    "BESCOM", "MESCOM", "HESCOM", "GESCOM", "CESC Mysore",
    "MSEDCL", "TANGEDCO", "KSEB", "UPPCL", "BSES", "Tata Power", "Other"
)

data class CitizenProfile(
    val name: String,
    val email: String,
    val area: String,
    val location: String,
    val locationType: String = "city",
    val points: Int = 0,
    val likedComplaintIds: List<String> = emptyList()
)

data class DeptAccount(
    val id: String = "",
    val fullName: String,
    val departmentName: String,
    val area: String,
    val zone: String,
    val email: String,
    val passwordHash: String = "",
    val certificateName: String = "",
    val certificateUrl: String? = null,
    val status: String = "pending",
    val warningsCount: Int = 0
)

data class Complaint(
    val id: String,
    val title: String,
    val description: String,
    val category: String,
    val severity: String,
    val status: String,
    val locationType: String,
    val area: String,
    val location: String,
    val reporterName: String,
    val reporterEmail: String,
    val assignedDeptName: String = "",
    val assignedOfficerName: String = "",
    val assignedOfficerEmail: String = "",
    val affectedCount: Int = 1,
    val slaDeadline: String,
    val photoUrl: String? = null,
    val resolutionPhotoUrl: String? = null,
    val createdAt: String = ""
)

data class WarningNotice(
    val id: String,
    val complaintId: String,
    val complaintTitle: String,
    val area: String,
    val officerEmail: String,
    val officerName: String,
    val departmentName: String,
    val message: String,
    val read: Boolean = false,
    val createdAt: String = ""
)

data class RewardTransaction(
    val id: String,
    val userEmail: String,
    val userName: String,
    val action: String,
    val points: Int,
    val createdAt: String = ""
)
