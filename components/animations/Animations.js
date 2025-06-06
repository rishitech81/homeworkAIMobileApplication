import { Animated, Easing } from "react-native";
import { useRef, useMemo, useState } from "react";
export const Animations = {
    scale: function ({ children, duration, delay, fromValue, toValue, style }) {
        // scale animation reference created and default value added with validate that's a number or not
        const animation = useRef(new Animated.Value(fromValue !== 0 ? isNaN(fromValue) ? 0 : fromValue : 0)).current
        // useMemo for start() the animation and when values are chaning animation repeatedly start()
        useMemo(() => {
            Animated.timing(animation, {
                toValue: toValue !== 0 ? isNaN(toValue) ? 1 : toValue : 0,
                duration: duration ? isNaN(duration) ? 1000 : duration : 1000,
                delay: delay ? isNaN(delay) ? 0 : delay : 0,
                useNativeDriver: true
            }).start()
        }, [fromValue, toValue, duration, delay])
        return (
            // Animated view generating and providing animation parameters reference set on transform:[{scale}] object
            <Animated.View style={{ transform: [{ scale: animation }], ...style }}>{children}</Animated.View>
        );
    },
    scaleX: function ({ children, duration, delay, fromValue, toValue, style }) {
        // scale animation reference created and default value added with validate that's a number or not
        const animation = useRef(new Animated.Value(fromValue !== 0 ? isNaN(fromValue) ? 0 : fromValue : 0)).current
        // useMemo for start() the animation and when values are chaning animation repeatedly start()
        useMemo(() => {
            Animated.timing(animation, {
                toValue: toValue !== 0 ? isNaN(toValue) ? 1 : toValue : 0,
                duration: duration ? isNaN(duration) ? 1000 : duration : 1000,
                delay: delay ? isNaN(delay) ? 0 : delay : 0,
                useNativeDriver: true
            }).start()
        }, [fromValue, toValue, duration, delay])
        return (
            // Animated view generating and providing animation parameters reference set on transform:[{scale}] object
            <Animated.View style={{ transform: [{ scaleX: animation }], ...style }}>{children}</Animated.View>
        );
    },
    translateX: function ({ children, duration, delay, fromValue, toValue, onEnd, onStop, style }) {
        // translateX animation reference created and default value added with validate that's a number or not
        const animation = useRef(new Animated.Value(fromValue !== 0 ? isNaN(fromValue) ? 0 : fromValue : 0)).current
        // useMemo for start() the animation and when values are chaning animation repeatedly start()
        useMemo(() => {
            if (!onStop) {
                Animated.timing(animation, {
                    toValue: toValue !== 0 ? isNaN(toValue) ? 1 : toValue : 0,
                    duration: duration ? isNaN(duration) ? 1000 : duration : 1000,
                    delay: delay ? isNaN(delay) ? 0 : delay : 0,
                    useNativeDriver: true
                }).start(({ finished }) => {
                    if (finished && onEnd) {
                        onEnd()
                    }
                })
            }
            else {
                Animated.timing(animation).stop()
            }
        }, [fromValue, toValue, duration, delay, onStop])
        return (
            // Animated view generating and providing animation parameters reference set on transform:[{translateX}] object
            <Animated.View style={{ transform: [{ translateX: animation }], ...style }}>{children}</Animated.View>
        )
    },
    translateY: function ({ children, duration, delay, fromValue, toValue }) {
        // translateY animation reference created and default value added with validate that's a number or not
        const animation = useRef(new Animated.Value(fromValue !== 0 ? isNaN(fromValue) ? 0 : fromValue : 0)).current
        // useMemo for start() the animation and when values are chaning animation repeatedly start()
        useMemo(() => {
            Animated.timing(animation, {
                toValue: toValue !== 0 ? isNaN(toValue) ? 1 : toValue : 0,
                duration: duration ? isNaN(duration) ? 1000 : duration : 1000,
                delay: delay ? isNaN(delay) ? 0 : delay : 0,
                useNativeDriver: true
            }).start()
        }, [fromValue, toValue, duration, delay])
        return (
            // Animated view generating and providing animation parameters reference set on transform:[{translateY}] object
            <Animated.View style={{ transform: [{ translateY: animation }] }}>{children}</Animated.View>
        )
    },
    rotate: function ({ children, duration, delay, fromValue, toValue }) {
        // rotate animation reference created and default value added with validate that's a number or not
        const animation = useRef(new Animated.Value(0)).current
        // useMemo for start() the animation and when values are chaning animation repeatedly start()
        useMemo(() => {
            Animated.timing(animation, {
                toValue: 1,
                duration: duration ? isNaN(duration) ? 1000 : duration : 1000,
                delay: delay ? isNaN(delay) ? 0 : delay : 0,
                useNativeDriver: true
            }).start()
        }, [fromValue, toValue, duration, delay])
        const rotateInterpolate = animation.interpolate({
            inputRange: [0, 1],
            outputRange: [fromValue, toValue]
        })
        return (
            // Animated view generating and providing animation parameters reference set on transform:[{translateY}] object
            <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>{children}</Animated.View>
        )
    },
    fade: function ({ children, duration, delay, startOpacity,style }) {
        const animation = useRef(new Animated.Value(startOpacity ? startOpacity : 0)).current
        useMemo(() => {
            Animated.timing(animation, {
                toValue: 1,
                duration: duration ? isNaN(duration) ? 1000 : duration : 1000,
                delay: delay ? isNaN(delay) ? 0 : delay : 0,
                useNativeDriver: true
            }).start()
        }, [delay, duration])
        return (
            <Animated.View style={{ opacity: animation,...style }}>{children}</Animated.View>
        );
    },
    width: function ({ children, duration, outputRange }) {
        const animation = useRef(new Animated.Value(0)).current
        useMemo(() => {
            Animated.timing(animation, {
                toValue: 1,
                duration: duration ? isNaN(duration) ? 1000 : duration : 1000
            }).start()
        }, [duration])
        const inputRange = [0, 1];
        const outputR = outputRange ? outputRange : ["0%", "100%"]
        const animateStyles = {
            width: animation.interpolate({ inputRange, outputR })
        }
        return (
            <Animated.View style={animateStyles}>{children}</Animated.View>
        );
    },
    height: function ({ children, duration, outputRange }) {
        const animation = useRef(new Animated.Value(0)).current
        useMemo(() => {
            Animated.timing(animation, {
                toValue: 1,
                duration: duration ? isNaN(duration) ? 1000 : duration : 1000,
                easing:Easing.linear,
                useNativeDriver:false
            }).start()
        }, [duration])
        const inputRange = [0, 1];
        const outputR = outputRange ? outputRange : ["0%", "100%"]
        const animateStyles = {
            height: animation.interpolate({ inputRange, outputR })
        }
        return (
            <Animated.View style={animateStyles}>{children}</Animated.View>
        );
    },
}