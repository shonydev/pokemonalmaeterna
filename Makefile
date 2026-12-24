# Butano project Makefile
TARGET := pokemonalmaeterna
ROM_TITLE := ALMAETERNA
ROM_CODE := PAE

LIBBUTANO ?= ../butano/butano
LIBBUTANOABS := $(abspath $(LIBBUTANO))

include $(LIBBUTANO)/butano.mak
