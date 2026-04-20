package com.mybookmydoctor.dto;

public class DoctorPerformanceDto {

    private double avgRating;
    private long   totalFeedbacks;
    private double completionRate;   // completed / total * 100
    private long   totalAppointments;
    private long   completedAppointments;
    private long   missedAppointments;

    public DoctorPerformanceDto() {}

    public double getAvgRating()                   { return avgRating; }
    public void setAvgRating(double v)             { this.avgRating = v; }

    public long getTotalFeedbacks()                { return totalFeedbacks; }
    public void setTotalFeedbacks(long v)          { this.totalFeedbacks = v; }

    public double getCompletionRate()              { return completionRate; }
    public void setCompletionRate(double v)        { this.completionRate = v; }

    public long getTotalAppointments()             { return totalAppointments; }
    public void setTotalAppointments(long v)       { this.totalAppointments = v; }

    public long getCompletedAppointments()         { return completedAppointments; }
    public void setCompletedAppointments(long v)   { this.completedAppointments = v; }

    public long getMissedAppointments()            { return missedAppointments; }
    public void setMissedAppointments(long v)      { this.missedAppointments = v; }
}
