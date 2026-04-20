package com.mybookmydoctor.dto;

public class ChartDataDto {

    private String label;
    private long   count;

    public ChartDataDto() {}

    public ChartDataDto(String label, long count) {
        this.label = label;
        this.count = count;
    }

    public String getLabel()       { return label; }
    public void setLabel(String v) { this.label = v; }

    public long getCount()       { return count; }
    public void setCount(long v) { this.count = v; }
}
