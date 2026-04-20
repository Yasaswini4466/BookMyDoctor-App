package com.mybookmydoctor.dto;

public class AppointmentStatsDto {

    private long total;
    private long pending;
    private long approved;
    private long completed;
    private long cancelled;
    private long rejected;
    private long missed;

    public AppointmentStatsDto() {}

    public AppointmentStatsDto(long total, long pending, long approved,
                               long completed, long cancelled, long rejected, long missed) {
        this.total     = total;
        this.pending   = pending;
        this.approved  = approved;
        this.completed = completed;
        this.cancelled = cancelled;
        this.rejected  = rejected;
        this.missed    = missed;
    }

    public long getTotal()       { return total; }
    public void setTotal(long v) { this.total = v; }

    public long getPending()       { return pending; }
    public void setPending(long v) { this.pending = v; }

    public long getApproved()       { return approved; }
    public void setApproved(long v) { this.approved = v; }

    public long getCompleted()       { return completed; }
    public void setCompleted(long v) { this.completed = v; }

    public long getCancelled()       { return cancelled; }
    public void setCancelled(long v) { this.cancelled = v; }

    public long getRejected()       { return rejected; }
    public void setRejected(long v) { this.rejected = v; }

    public long getMissed()       { return missed; }
    public void setMissed(long v) { this.missed = v; }
}
