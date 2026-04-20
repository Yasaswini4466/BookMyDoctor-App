package com.mybookmydoctor.dto;

public class AdminAlertsDto {

    private long   pendingAppointmentsCount;
    private boolean pendingOverThreshold;

    private long   missedThisWeek;

    private long   doctorsWithNoAvailability;

    private long   cancelledThisWeek;
    private boolean highCancellationRate;

    public AdminAlertsDto() {}

    public long getPendingAppointmentsCount()              { return pendingAppointmentsCount; }
    public void setPendingAppointmentsCount(long v)        { this.pendingAppointmentsCount = v; }

    public boolean isPendingOverThreshold()                { return pendingOverThreshold; }
    public void setPendingOverThreshold(boolean v)         { this.pendingOverThreshold = v; }

    public long getMissedThisWeek()                        { return missedThisWeek; }
    public void setMissedThisWeek(long v)                  { this.missedThisWeek = v; }

    public long getDoctorsWithNoAvailability()             { return doctorsWithNoAvailability; }
    public void setDoctorsWithNoAvailability(long v)       { this.doctorsWithNoAvailability = v; }

    public long getCancelledThisWeek()                     { return cancelledThisWeek; }
    public void setCancelledThisWeek(long v)               { this.cancelledThisWeek = v; }

    public boolean isHighCancellationRate()                { return highCancellationRate; }
    public void setHighCancellationRate(boolean v)         { this.highCancellationRate = v; }
}
