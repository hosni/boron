<?php

declare(strict_types=1);

namespace Boron\PHPStan;

use Boron\Laravel\Support\RequestMacros;
use Illuminate\Http\Request;
use PHPStan\Reflection\ClassReflection;
use PHPStan\Reflection\MethodReflection;
use PHPStan\Reflection\MethodsClassReflectionExtension;
use PHPStan\Reflection\ReflectionProvider;

final class RequestMethodsExtension implements MethodsClassReflectionExtension
{
    public function __construct(private readonly ReflectionProvider $reflectionProvider)
    {
    }

    public function hasMethod(ClassReflection $classReflection, string $methodName): bool
    {
        return in_array($methodName, ['boronDate', 'boronDateImmutable'], true)
            && $classReflection->is(Request::class)
            && !$classReflection->hasNativeMethod($methodName)
            && $this->reflectionProvider->hasClass(RequestMacros::class);
    }

    public function getMethod(ClassReflection $classReflection, string $methodName): MethodReflection
    {
        return $this->reflectionProvider->getClass(RequestMacros::class)->getNativeMethod($methodName);
    }
}
