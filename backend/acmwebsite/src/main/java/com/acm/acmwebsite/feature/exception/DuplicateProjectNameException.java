package com.acm.acmwebsite.feature.exception;

public class DuplicateProjectNameException extends RuntimeException {
    public DuplicateProjectNameException(String name) {
        super("A project named \"" + name + "\" already exists.");
    }
}
