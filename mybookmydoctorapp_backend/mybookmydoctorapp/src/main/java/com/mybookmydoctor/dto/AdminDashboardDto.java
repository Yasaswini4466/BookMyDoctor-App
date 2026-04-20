package com.mybookmydoctor.dto;

public class AdminDashboardDto {

    private long totalDoctors;
    private long totalPatients;
    private long totalAppointments;
    private long pendingAppointments;
    private long approvedAppointments;
    private long completedAppointments;
    private long cancelledAppointments;
    private long rejectedAppointments;
    private long missedAppointments;
    private long totalFeedbacks;

    public AdminDashboardDto() {}

    public long getTotalDoctors()              { return totalDoctors; }
    public void setTotalDoctors(long v)        { this.totalDoctors = v; }

    public long getTotalPatients()             { return totalPatients; }
    public void setTotalPatients(long v)       { this.totalPatients = v; }

    public long getTotalAppointments()         { return totalAppointments; }
    public void setTotalAppointments(long v)   { this.totalAppointments = v; }

    public long getPendingAppointments()       { return pendingAppointments; }
    public void setPendingAppointments(long v) { this.pendingAppointments = v; }

    public long getApprovedAppointments()      { return approvedAppointments; }
    public void setApprovedAppointments(long v){ this.approvedAppointments = v; }

    public long getCompletedAppointments()     { return completedAppointments; }
    public void setCompletedAppointments(long v){ this.completedAppointments = v; }

    public long getCancelledAppointments()     { return cancelledAppointments; }
    public void setCancelledAppointments(long v){ this.cancelledAppointments = v; }

    public long getRejectedAppointments()      { return rejectedAppointments; }
    public void setRejectedAppointments(long v){ this.rejectedAppointments = v; }

    public long getMissedAppointments()        { return missedAppointments; }
    public void setMissedAppointments(long v)  { this.missedAppointments = v; }

    public long getTotalFeedbacks()            { return totalFeedbacks; }
    public void setTotalFeedbacks(long v)      { this.totalFeedbacks = v; }
}
